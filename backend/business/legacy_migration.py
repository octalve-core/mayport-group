"""MAY-08 offline importer. No legacy credential, publication, or file trust is inherited."""
import hashlib
import json
import re
from collections import Counter
from datetime import datetime
from uuid import UUID

import psycopg
from psycopg.rows import dict_row
from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from django.db import connection, transaction
from django.utils import timezone

from accounts.models import User
from .models import Content, Revision, Enquiry
from .policy import CATEGORY_DEPARTMENT

# All legacy tables accounted for. Only explicitly mapped columns are read.
TABLES=("announcements","audit_logs","enquiries","internal_notes","job_applications",
        "leadership_profiles","media_assets","news_posts","newsletter_subscriptions",
        "pages","projects","services","sessions","site_settings","staff_documents","users","vacancies")
MAPPED={
 "users":("id,email,name,role,department,active",),
 "enquiries":("id,reference,type,name,email,phone,organisation,message,status,assigned_to,consent_at,created_at",),
 "pages":("id,slug,title,excerpt,content,status",),
 "services":("id,slug,title,summary,content,status",),
 "projects":("id,slug,title,summary,content,status,client_name,location,category,started_at,completed_at",),
 "news_posts":("id,slug,title,excerpt,content,status,category",),
 "vacancies":("id,slug,title,description,status,closes_at,department,location,employment_type",),
}
KINDS={"pages":("page","corporate"),"services":("service","operations"),"projects":("project","operations"),
       "news_posts":("news","communications"),"vacancies":("vacancy","hr")}
MAX_ROWS=10000
MAX_SNAPSHOT_BYTES=64*1024*1024

class MigrationBlocked(Exception):
    pass

def canonical(value):
    return json.dumps(value,sort_keys=True,ensure_ascii=False,separators=(",",":"),default=str)

def digest(value):
    return hashlib.sha256(canonical(value).encode()).hexdigest()

def source_snapshot(dsn):
    """A bounded, repeatable, read-only source snapshot; no secrets exported."""
    with psycopg.connect(dsn,connect_timeout=10,row_factory=dict_row) as conn:
        with conn.cursor() as cur:
            cur.execute("SET TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY")
            cur.execute("SET LOCAL statement_timeout = '30s'")
            cur.execute("SELECT current_database() AS db")
            db=cur.fetchone()["db"]
            counts={}; records={}; total_bytes=0
            for table in TABLES:
                cur.execute(f'SELECT count(*) AS total FROM public."{table}"')
                counts[table]=cur.fetchone()["total"]
                if table in MAPPED:
                    if counts[table]>MAX_ROWS:
                        raise MigrationBlocked("Mapped source table exceeds rehearsal limit: "+table)
                    cur.execute(f'SELECT coalesce(sum(octet_length(row_to_json(q)::text)),0) AS bytes FROM (SELECT {MAPPED[table][0]} FROM public."{table}") q')
                    total_bytes+=cur.fetchone()["bytes"]
                    if total_bytes>MAX_SNAPSHOT_BYTES:
                        raise MigrationBlocked("Mapped snapshot exceeds 64 MiB; prepare a reviewed bounded extract.")
                    cur.execute(f'SELECT {MAPPED[table][0]} FROM public."{table}" ORDER BY id')
                    records[table]=cur.fetchall()
            return db,counts,records

def bounded(value,limit,required=True):
    if not isinstance(value,str) or len(value)>limit or (required and not value.strip()) or "\x00" in value:
        raise MigrationBlocked("invalid_field")
    return value

def email(value):
    value=bounded(value,320).strip().lower()
    try:validate_email(value)
    except ValidationError:raise MigrationBlocked("invalid_email") from None
    return value

def body_text(value):
    if isinstance(value,str):
        return bounded(value,60000)
    # JSON rich-text structures cannot be flattened without losing meaning.
    if isinstance(value,list) and value and all(isinstance(x,str) for x in value):
        return bounded("\n\n".join(value),60000)
    raise MigrationBlocked("structured_content_requires_review")

def normalize(table,row):
    pk=UUID(str(row["id"]))
    if table=="users":
        return {"id":pk,"email":email(row["email"]),"name":bounded(row["name"],160),
                "role":"staff","department":"","is_active":False}
    if table=="enquiries":
        bounded(row["reference"],40)
        category=row["type"]
        if category not in CATEGORY_DEPARTMENT or row["status"] not in ("new","in_progress","resolved","closed"):
            raise MigrationBlocked("unknown_category_or_status")
        if row["assigned_to"] is not None:
            raise MigrationBlocked("assignment_requires_review")
        if not isinstance(row["consent_at"],datetime) or not isinstance(row["created_at"],datetime):
            raise MigrationBlocked("missing_historical_dates")
        return {"id":pk,"category":category,"department":CATEGORY_DEPARTMENT[category],
                "name":bounded(row["name"],160),"email":email(row["email"]),
                "phone":bounded(row["phone"] or "",40,False),"organisation":bounded(row["organisation"] or "",180,False),
                "message":bounded(row["message"],5000),"status":row["status"],
                "privacy_version":"legacy-unverified","submitted_at":row["created_at"]}
    kind,department=KINDS[table]
    slug=bounded(row["slug"],160)
    if not re.fullmatch(r"[A-Za-z0-9_-]+",slug):
        raise MigrationBlocked("invalid_slug")
    summary=bounded(row.get("summary",row.get("excerpt")) or "",1000,False)
    closes=row.get("closes_at")
    if kind=="vacancy" and not isinstance(closes,datetime):
        raise MigrationBlocked("vacancy_missing_closing_date")
    # Preserve extra public fields as plain text in a draft; source status is never authoritative.
    body=body_text(row.get("content",row.get("description")))
    extra=[f"{key.replace('_',' ').title()}: {row[key]}" for key in
           ("category","client_name","location","started_at","completed_at","department","employment_type") if row.get(key)]
    if extra:body=bounded(body+"\n\n"+"\n".join(extra),60000)
    return {"id":pk,"kind":kind,"department":department,"slug":slug,"title":bounded(row["title"],240),
            "summary":summary,"body":body,"closes_at":closes}

def existing_matches(table,values,actor):
    pk=values["id"]
    if table=="users":
        obj=User.objects.filter(pk=pk).first()
        if not obj:return False
        return (all(getattr(obj,k)==v for k,v in values.items()) and not obj.has_usable_password()
                and not obj.is_staff and not obj.is_superuser)
    if table=="enquiries":
        obj=Enquiry.objects.filter(pk=pk).first()
        return bool(obj and obj.version==1 and obj.assignee_id is None and all(getattr(obj,k)==v for k,v in values.items()))
    obj=Content.objects.filter(pk=pk).first()
    if not obj or obj.created_by_id!=actor.pk or obj.state!="draft" or obj.version!=1 or obj.revision!=1 or obj.published_version is not None:
        return False
    rev=Revision.objects.filter(item=obj,number=1,author=actor).first()
    return bool(rev and all(getattr(obj,k)==values[k] for k in ("kind","slug","department")) and
                all(getattr(rev,k)==values[k] for k in ("title","summary","body","closes_at")))

def collision(table,values):
    if table=="users":
        return User.objects.filter(pk=values["id"]).exists() or User.objects.filter(email__iexact=values["email"]).exists()
    if table=="enquiries":
        return Enquiry.objects.filter(pk=values["id"]).exists()
    return Content.objects.filter(pk=values["id"]).exists() or Content.objects.filter(kind=values["kind"],slug=values["slug"]).exists()

def create(table,values,actor):
    if table=="users":
        user=User(**values);user.set_unusable_password();user.save(force_insert=True)
    elif table=="enquiries":
        obj=Enquiry.objects.create(**{k:v for k,v in values.items() if k!="submitted_at"})
        Enquiry.objects.filter(pk=obj.pk).update(submitted_at=values["submitted_at"])
    else:
        obj=Content.objects.create(**{k:values[k] for k in ("id","kind","slug","department")},created_by=actor)
        Revision.objects.create(item=obj,number=1,author=actor,**{k:values[k] for k in ("title","summary","body","closes_at")})

@transaction.atomic
def reconcile(counts,records,actor,*,apply=False,expected_digest=None):
    """Single target transaction, collision-safe and ledger-backed. No destructive undo."""
    from .models import LegacyImportReceipt
    # Only one offline import at a time; no concurrent import or silent merge.
    with connection.cursor() as cur:
        cur.execute("SELECT pg_advisory_xact_lock(803062026)")
    if not actor.is_active or not actor.is_superuser or not actor.is_staff or actor.role!="super_admin":
        raise MigrationBlocked("An explicit active super administrator import actor is required.")
    snapshot_digest=digest({"counts":counts,"records":records})
    if apply and expected_digest!=snapshot_digest:
        raise MigrationBlocked("Source snapshot differs from reviewed plan.")
    report={"snapshot_sha256":snapshot_digest,"tables":{},"mode":"apply" if apply else "plan"}
    pending=[]
    seen=set()
    for table in TABLES:
        info={"source":counts[table],"eligible":0,"already_imported":0,"blocked":0,"reasons":{}}
        reasons=Counter()
        if table not in MAPPED:
            info["blocked"]=counts[table]
            if counts[table]:reasons["retained_in_source_archive_only"]=counts[table]
        else:
            if len(records[table])!=counts[table]:raise MigrationBlocked("Source count mismatch.")
            for row in records[table]:
                try:
                    values=normalize(table,row)
                    key=(table,str(values["id"]))
                    row_hash=digest(row)
                    receipt=LegacyImportReceipt.objects.filter(source_table=table,source_id=values["id"]).first()
                    if receipt:
                        if receipt.source_sha256!=row_hash or not existing_matches(table,values,actor):
                            raise MigrationBlocked("source_or_target_changed")
                        info["already_imported"]+=1;continue
                    unique_key=("email",values["email"]) if table=="users" else ("enquiry",str(values["id"])) if table=="enquiries" else ("content",values["kind"],values["slug"])
                    id_key=("user" if table=="users" else "enquiry" if table=="enquiries" else "content-id",str(values["id"]))
                    if unique_key in seen or id_key in seen or collision(table,values):
                        raise MigrationBlocked("identifier_collision")
                    seen.update((unique_key,id_key))
                    pending.append((table,row,values,row_hash))
                    info["eligible"]+=1
                except (MigrationBlocked,ValueError,TypeError,KeyError) as exc:
                    reason=str(exc) if isinstance(exc,MigrationBlocked) else "invalid_source_record"
                    reasons[reason]+=1;info["blocked"]+=1
        info["reasons"]=dict(reasons);report["tables"][table]=info
    if apply:
        if any(v["blocked"] for v in report["tables"].values()):
            raise MigrationBlocked("Unresolved source records block application; review the plan and use an approved isolated source extract.")
        for table,row,values,row_hash in pending:
            create(table,values,actor)
            LegacyImportReceipt.objects.create(source_table=table,source_id=values["id"],source_sha256=row_hash,
                source_reference=row.get("reference",""),source_consent_at=row.get("consent_at"),import_actor=actor)
            if not existing_matches(table,values,actor):
                raise MigrationBlocked("Target reconciliation failed.")
    report["totals"]={key:sum(x[key] for x in report["tables"].values()) for key in ("source","eligible","already_imported","blocked")}
    return report
