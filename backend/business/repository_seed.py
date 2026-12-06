"""Import repository-derived editorial text as reviewable drafts, never public content."""
import hashlib
import json
from pathlib import Path
from uuid import NAMESPACE_URL, uuid5

from django.db import connection, transaction
from .models import Content, Revision, LegacyImportReceipt, BusinessEvent
from .legacy_migration import MigrationBlocked, digest, existing_matches, collision, create, normalize

MANIFEST=Path(__file__).with_name("repository_drafts.json")
ROOT=Path(__file__).resolve().parents[2]

def load_manifest():
    data=json.loads(MANIFEST.read_text(encoding="utf-8"))
    records=data["records"]
    if not isinstance(records,list) or len(records)!=8:
        raise MigrationBlocked("Unexpected repository draft inventory.")
    for row in records:
        path=ROOT/row["source_path"]
        if not path.resolve().is_relative_to(ROOT/"frontend"/"src"/"features"):
            raise MigrationBlocked("Invalid source path.")
        raw=path.read_bytes()
        git_blob=hashlib.sha1(b"blob "+str(len(raw)).encode()+b"\x00"+raw).hexdigest()
        if git_blob!=row["source_git_blob"]:
            raise MigrationBlocked("Repository source changed; regenerate and review the draft manifest.")
    return data

@transaction.atomic
def seed_repository(actor,*,apply=False,expected_digest=None):
    with connection.cursor() as cur:
        cur.execute("SELECT pg_advisory_xact_lock(803062026)")
    if not actor.is_active or not actor.is_superuser or not actor.is_staff or actor.role!="super_admin":
        raise MigrationBlocked("Explicit active super administrator import actor required.")
    manifest=load_manifest()
    checksum=digest(manifest)
    if apply and checksum!=expected_digest:
        raise MigrationBlocked("Repository draft manifest differs from the reviewed plan.")
    pending=[]
    already=0
    seen=set()
    for row in manifest["records"]:
        table={"page":"pages","service":"services"}.get(row["kind"])
        if table is None:
            raise MigrationBlocked("Unsupported repository draft type.")
        pk=uuid5(NAMESPACE_URL,"mayport-repository-draft:"+row["kind"]+":"+row["slug"])
        values=normalize(table,{"id":pk,"slug":row["slug"],"title":row["title"],
                              "summary":row["summary"],"content":row["body"],"status":"draft"})
        if values["department"]!=row["department"] or (row["kind"],row["slug"]) in seen:
            raise MigrationBlocked("Invalid or duplicate repository draft scope.")
        seen.add((row["kind"],row["slug"]))
        receipt=LegacyImportReceipt.objects.filter(source_table="repository_drafts",source_id=pk).first()
        if receipt:
            if receipt.source_sha256!=digest(row) or not existing_matches(table,values,actor):
                raise MigrationBlocked("Repository draft or its target changed; no overwrite permitted.")
            already+=1
        elif collision(table,values):
            raise MigrationBlocked("Existing content identifier conflicts with a repository draft.")
        else:
            pending.append((table,values,row))
    if apply:
        for table,values,row in pending:
            create(table,values,actor)
            LegacyImportReceipt.objects.create(source_table="repository_drafts",source_id=values["id"],
                source_sha256=digest(row),source_reference=row["source_git_blob"],import_actor=actor)
            BusinessEvent.objects.create(actor=actor,department=values["department"],
                action="repository_draft_imported",object_kind="content",object_id=values["id"],revision=1)
            if not existing_matches(table,values,actor):
                raise MigrationBlocked("Repository draft reconciliation failed.")
    return {"manifest_sha256":checksum,"source_commit":manifest["source_commit"],"eligible":len(pending),
            "already_imported":already,"published":0,"mode":"apply" if apply else "plan"}
