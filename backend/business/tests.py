import json
from datetime import timedelta
from unittest.mock import patch
from uuid import uuid4

from django.db import DatabaseError, IntegrityError, transaction
from django.test import Client, TestCase, TransactionTestCase, override_settings
from django.utils import timezone

from accounts.models import User, Passkey
from accounts.security import role_binding, revoke_sessions
from .models import Content, Revision, Notification, BusinessEvent, Enquiry, Application, Asset

PREFIX="/api/v1/business/"
PASSWORD="Mayport-test-password-123"


def account(role,department):
    return User.objects.create_user(f"{uuid4().hex}@example.invalid",PASSWORD,name=role,role=role,department=department)


def browser(user=None, enforce=True):
    client=Client(enforce_csrf_checks=enforce)
    if user:
        client.force_login(user)
        session=client.session
        session["security_stamp"]=str(user.security_stamp)
        session["role_binding"]=role_binding(user)
        if user.role != User.Role.STAFF or user.is_staff:
            key=Passkey.objects.create(user=user,credential_digest=uuid4().hex,credential_id=b"test",public_key=b"test")
            session["passkey"]=str(key.pk)
        session.save()
    return client


def post(client,path,data,method="post"):
    token=client.get("/api/v1/auth/csrf/").json()["csrf_token"]
    return getattr(client,method)(PREFIX+path,data,content_type="application/json",HTTP_X_CSRFTOKEN=token)


@override_settings(MAYPORT_BUSINESS_ENABLED=True,MAYPORT_AUTH_ENABLED=True,MAYPORT_PUBLIC_INTAKE_ENABLED=True,
                   MAYPORT_PRIVACY_VERSION="2026-12-test",MAYPORT_TURNSTILE_HOSTNAME="localhost")
class BusinessTests(TestCase):
    def setUp(self):
        self.editor=account(User.Role.EDITOR,"communications")
        self.approver=account(User.Role.APPROVER,"communications")
        self.other=account(User.Role.EDITOR,"operations")
        self.staff=account(User.Role.STAFF,"communications")
        self.admin=User.objects.create_superuser("admin@example.invalid",PASSWORD,name="Admin")
        self.e=browser(self.editor)
        self.a=browser(self.approver)
        self.o=browser(self.other)
        self.s=browser(self.staff)
        self.root=browser(self.admin)
        self.public=browser()
        self.data={"kind":"news","slug":"news-one","department":"communications","title":"First title","summary":"Summary","body":"First approved body"}

    def create(self,client=None,data=None):
        response=post(client or self.e,"content/",data or self.data)
        self.assertEqual(response.status_code,201,response.content)
        return response.json()

    def action(self,client,item,action):
        response=post(client,f"content/{item['id']}/actions/",{"action":action,"version":item["version"]})
        self.assertEqual(response.status_code,200,response.content)
        return response.json()

    def publish(self,item,drafter=None,reviewer=None):
        item=self.action(drafter or self.e,item,"submit")
        item=self.action(reviewer or self.a,item,"approve")
        return self.action(reviewer or self.a,item,"publish")

    def test_draft_hidden_until_approved_and_published(self):
        item=self.create()
        endpoint=PREFIX+"public/content/news/news-one/"
        self.assertEqual(self.public.get(endpoint).status_code,404)
        item=self.action(self.e,item,"submit")
        self.assertEqual(self.public.get(endpoint).status_code,404)
        item=self.action(self.a,item,"approve")
        self.assertEqual(self.public.get(endpoint).status_code,404)
        self.action(self.a,item,"publish")
        result=self.public.get(endpoint)
        self.assertEqual(result.status_code,200)
        self.assertEqual(result.json()["body"],"First approved body")
        self.assertNotIn("department",result.json())
        self.assertNotIn("author_id",result.json())
        listing=self.public.get(PREFIX+"public/content/news/").json()["results"]
        self.assertNotIn("body",listing[0])
        self.assertEqual(listing[0]["title"],"First title")

    def test_publication_links_follow_revision_approval_and_scope(self):
        video = {"url":"https://youtu.be/abcdefghijk","language":"en","category":"Operations","featured":True,"display_order":2}
        item = self.create(data=dict(self.data,kind="media",slug="video-one",publication=video))
        endpoint = PREFIX+"public/content/media/video-one/"
        self.assertEqual(self.public.get(endpoint).status_code,404)
        self.assertEqual(self.o.get(PREFIX+f"content/{item['id']}/").status_code,404)
        self.assertEqual(self.e.get(PREFIX+f"content/{item['id']}/").json()["current"]["publication"]["url"],"https://www.youtube.com/watch?v=abcdefghijk")
        item = self.publish(item)
        result = self.public.get(endpoint).json()
        self.assertEqual(result["body"],self.data["body"])
        self.assertTrue(result["publication"]["featured"])
        listing = self.public.get(PREFIX+"public/content/media/").json()["results"][0]
        self.assertNotIn("body",listing)
        self.assertEqual(listing["publication"],result["publication"])
        revised = post(self.e,f"content/{item['id']}/revisions/",{"version":item["version"],"title":"Updated","body":"","publication":dict(video,url="https://youtu.be/lmnopqrstuv")})
        self.assertEqual(revised.status_code,201,revised.content)
        self.assertEqual(self.public.get(endpoint).json()["publication"]["url"],result["publication"]["url"])
        item=self.publish(revised.json())
        self.assertEqual(self.public.get(endpoint).json()["publication"]["url"],"https://www.youtube.com/watch?v=lmnopqrstuv")
        self.action(self.a,item,"archive")
        self.assertEqual(self.public.get(endpoint).status_code,404)

    def test_document_link_and_invalid_metadata(self):
        document={"url":"https://drive.google.com/file/d/example/view","language":"fr","category":"Corporate profile","featured":False,"display_order":0}
        self.publish(self.create(data=dict(self.data,kind="document",slug="document-one",publication=document)))
        self.assertEqual(self.public.get(PREFIX+"public/content/document/document-one/").json()["publication"],document)
        for i,url in enumerate(["http://example.com/a","https://localhost/a","https://drive.google.com:444/a"]):
            self.assertEqual(post(self.e,"content/",dict(self.data,kind="document",slug=f"bad-{i}",publication=dict(document,url=url))).status_code,400)
        self.assertEqual(post(self.e,"content/",dict(self.data,kind="media",slug="bad-video",publication=dict(document,url="https://example.com/watch?v=abcdefghijk"))).status_code,400)
        self.assertEqual(post(self.e,"content/",dict(self.data,slug="bad-kind",publication=document)).status_code,400)

    def test_news_cover_and_category_are_revision_scoped(self):
        metadata={"url":"","category":"Operations","language":"en","featured":False,"display_order":0,"cover":"operations"}
        item=self.create(data=dict(self.data,slug="article-cover",publication=metadata))
        endpoint=PREFIX+"public/content/news/article-cover/"
        self.assertEqual(self.public.get(endpoint).status_code,404)
        item=self.publish(item)
        self.assertEqual(self.public.get(endpoint).json()["publication"],metadata)
        self.assertEqual(post(self.e,"content/",dict(self.data,slug="bad-cover",publication=dict(metadata,cover="unsupported"))).status_code,400)
        self.assertEqual(post(self.e,"content/",dict(self.data,slug="empty-article",body="",publication=metadata)).status_code,400)
        revised=post(self.e,f"content/{item['id']}/revisions/",{"version":item["version"],"title":"Revised article","body":"New body","publication":dict(metadata,cover="marine")})
        self.assertEqual(revised.status_code,201,revised.content)
        self.assertEqual(self.public.get(endpoint).json()["publication"]["cover"],"operations")
        self.publish(revised.json())
        self.assertEqual(self.public.get(endpoint).json()["publication"]["cover"],"marine")

    def test_revision_does_not_replace_public_snapshot(self):
        item=self.publish(self.create())
        response=post(self.e,f"content/{item['id']}/revisions/",{"version":item["version"],"title":"Second title","body":"Unapproved change"})
        self.assertEqual(response.status_code,201,response.content)
        second=response.json()
        self.assertEqual(second["revision"],2)
        self.assertEqual(self.public.get(PREFIX+"public/content/news/news-one/").json()["body"],"First approved body")
        history=self.e.get(PREFIX+f"content/{item['id']}/revisions/").json()["results"]
        self.assertEqual([r["revision"] for r in history],[2,1])
        second=self.publish(second)
        self.assertEqual(self.public.get(PREFIX+"public/content/news/news-one/").json()["body"],"Unapproved change")
        self.action(self.a,second,"archive")
        self.assertEqual(self.public.get(PREFIX+"public/content/news/news-one/").status_code,404)
        self.assertEqual(Revision.objects.count(),2)

    def test_department_and_role_separation(self):
        item=self.create()
        self.assertEqual(self.o.get(PREFIX+"content/").json()["results"],[])
        self.assertEqual(self.o.get(PREFIX+f"content/{item['id']}/").status_code,404)
        self.assertEqual(self.o.get(PREFIX+f"content/{item['id']}/revisions/").status_code,404)
        self.assertEqual(post(self.o,"content/",self.data).status_code,403)
        self.assertEqual(post(self.a,"content/",self.data).status_code,403)
        self.assertEqual(self.s.get(PREFIX+"content/").status_code,403)
        self.assertEqual(post(self.e,f"content/{item['id']}/actions/",{"version":item["version"],"action":"approve"}).status_code,403)
        item=self.action(self.e,item,"submit")
        self.assertEqual(post(self.e,f"content/{item['id']}/actions/",{"version":item["version"],"action":"publish"}).status_code,403)
        self.assertEqual(post(self.o,f"content/{item['id']}/actions/",{"version":item["version"],"action":"approve"}).status_code,404)

    def test_superadmin_cannot_approve_own_revision(self):
        item=self.create(self.root)
        item=self.action(self.root,item,"submit")
        self.assertEqual(post(self.root,f"content/{item['id']}/actions/",{"version":item["version"],"action":"approve"}).status_code,403)

    def test_stale_write_and_mass_assignment_rejected(self):
        item=self.create()
        self.assertEqual(post(self.e,"content/",dict(self.data,slug="malicious",state="published")).status_code,400)
        self.assertEqual(post(self.e,"content/",self.data).status_code,409)
        submitted=self.action(self.e,item,"submit")
        self.assertEqual(post(self.a,f"content/{item['id']}/actions/",{"version":item["version"],"action":"approve"}).status_code,409)
        self.assertEqual(post(self.e,f"content/{item['id']}/revisions/",{"version":submitted["version"],"title":"Edit","body":"Edit"}).status_code,409)
        token=self.e.get("/api/v1/auth/csrf/").json()["csrf_token"]
        self.assertEqual(self.e.delete(PREFIX+f"content/{item['id']}/",HTTP_X_CSRFTOKEN=token).status_code,405)

    def test_department_change_and_revocation(self):
        item=self.create()
        self.editor.department="operations"
        self.editor.save(update_fields=["department"])
        self.assertEqual(self.e.get(PREFIX+f"content/{item['id']}/").status_code,403)
        revoke_sessions(self.approver.pk)
        self.assertEqual(self.a.get(PREFIX+"content/").status_code,403)

    def test_staff_resources_never_public_and_scope(self):
        item=self.create(self.root,dict(self.data,kind="staff",slug="internal",department="communications"))
        self.publish(item,self.root,self.a)
        self.assertEqual(self.public.get(PREFIX+"public/content/staff/").status_code,404)
        self.assertEqual(self.s.get(PREFIX+"staff/resources/internal/").json()["body"],"First approved body")
        self.assertEqual(self.o.get(PREFIX+"staff/resources/internal/").status_code,404)
        self.assertEqual(self.public.get(PREFIX+"staff/resources/").status_code,403)

    def test_audit_and_notifications_scoped(self):
        item=self.create()
        item=self.action(self.e,item,"submit")
        notice=Notification.objects.get(recipient=self.approver)
        self.assertEqual(self.a.get(PREFIX+"notifications/").json()["results"][0]["id"],str(notice.pk))
        self.assertEqual(self.o.get(PREFIX+"notifications/").json()["results"],[])
        self.assertEqual(post(self.o,f"notifications/{notice.pk}/read/",{}).status_code,404)
        self.assertEqual(post(self.a,f"notifications/{notice.pk}/read/",{}).status_code,200)
        self.assertEqual(self.e.get(PREFIX+"audit/").status_code,403)
        auditor=browser(account(User.Role.AUDITOR,"operations"))
        self.assertEqual(auditor.get(PREFIX+"audit/").json()["results"],[])
        audit=self.root.get(PREFIX+"audit/").json()["results"]
        self.assertTrue(any(row["action"]=="content_submit" for row in audit))
        self.assertNotIn("body",audit[0])

    def test_asset_registration_is_quarantine_only(self):
        payload={"department":"communications","purpose":"document","filename":"profile.pdf","mime_type":"application/pdf","size":120,"sha256":"a"*64}
        response=post(self.e,"assets/",payload)
        self.assertEqual(response.status_code,201,response.content)
        self.assertEqual(response.json()["state"],"quarantined")
        self.assertNotIn("object_key",response.json())
        self.assertEqual(post(self.e,"assets/",dict(payload,filename="../file.pdf")).status_code,400)
        self.assertEqual(post(self.e,"assets/",dict(payload,mime_type="image/png")).status_code,400)
        self.assertEqual(post(self.e,"assets/",dict(payload,sha256="no")).status_code,400)
        self.assertEqual(post(self.e,"assets/",dict(payload,state="clean")).status_code,400)
        self.assertEqual(post(self.o,"assets/",payload).status_code,403)
        self.assertEqual(Asset.objects.count(),1)
        self.assertEqual(self.public.get(PREFIX+"assets/").status_code,403)

    def intake(self,path,data):
        token=self.public.get(PREFIX+"public/intake/csrf/").json()["csrf_token"]
        return self.public.post(PREFIX+path,data,content_type="application/json",HTTP_X_CSRFTOKEN=token)

    def intake_data(self,**extra):
        return {"name":"Test Candidate","email":"test@example.invalid","privacy_version":"2026-12-test",
                "turnstile_token":uuid4().hex,**extra}

    def test_public_enquiry_csrf_bot_replay_and_assignment(self):
        payload=self.intake_data(category="service",message="A valid service enquiry.")
        self.assertEqual(self.public.post(PREFIX+"public/enquiries/",payload,content_type="application/json").status_code,403)
        with patch("business.intake.verify_turnstile",return_value=False):
            self.assertEqual(self.intake("public/enquiries/",payload).status_code,422)
        payload["turnstile_token"]=uuid4().hex
        with patch("business.intake.verify_turnstile",return_value=True):
            result=self.intake("public/enquiries/",payload)
            self.assertEqual(result.status_code,201,result.content)
            self.assertEqual(self.intake("public/enquiries/",payload).status_code,422)
        obj=Enquiry.objects.get()
        self.assertEqual(obj.department,"operations")
        officer=account(User.Role.ENQUIRY_OFFICER,"operations")
        colleague=browser(officer)
        other=browser(account(User.Role.ENQUIRY_OFFICER,"general"))
        self.assertEqual(other.get(PREFIX+"enquiries/").json()["results"],[])
        self.assertEqual(other.get(PREFIX+f"enquiries/{obj.pk}/").status_code,404)
        self.assertEqual(self.e.get(PREFIX+"enquiries/").status_code,403)
        self.assertEqual(post(colleague,f"enquiries/{obj.pk}/",{"version":1,"assignee":str(officer.pk)},method="patch").status_code,403)
        self.assertEqual(post(self.root,f"enquiries/{obj.pk}/",{"version":1,"assignee":str(self.editor.pk)},method="patch").status_code,400)
        result=post(self.root,f"enquiries/{obj.pk}/",{"version":1,"assignee":str(officer.pk)},method="patch")
        self.assertEqual(result.status_code,200,result.content)
        self.assertEqual(post(colleague,f"enquiries/{obj.pk}/",{"version":2,"status":"in_progress"},method="patch").status_code,200)
        self.assertEqual(post(colleague,f"enquiries/{obj.pk}/",{"version":2,"status":"resolved"},method="patch").status_code,409)
        self.assertTrue(Notification.objects.filter(recipient=officer,action="enquiry_assigned").exists())

    def test_application_requires_published_open_vacancy_and_hr_scope(self):
        hr=browser(account(User.Role.HR_ADMIN,"hr"))
        reviewer=browser(account(User.Role.APPROVER,"hr"))
        vacancy=self.create(hr,dict(self.data,kind="vacancy",slug="engineer",department="hr",closes_at=(timezone.now()+timedelta(days=1)).isoformat(),publication={"url":"","location":"Lagos, Nigeria","category":"Full-time"}))
        with patch("business.intake.verify_turnstile",return_value=True):
            self.assertEqual(self.intake("public/applications/",self.intake_data(vacancy=vacancy["id"],statement="A valid application statement.",cv_url="https://drive.google.com/file/d/example/view")).status_code,404)
            vacancy=self.publish(vacancy,hr,reviewer)
            result=self.intake("public/applications/",self.intake_data(vacancy=vacancy["id"],statement="A valid application statement.",cv_url="https://drive.google.com/file/d/example/view"))
            self.assertEqual(result.status_code,201,result.content)
        self.assertEqual(self.public.get(PREFIX+"public/content/vacancy/engineer/").json()["publication"]["location"],"Lagos, Nigeria")
        obj=Application.objects.get()
        self.assertEqual(obj.vacancy_revision.number,1)
        self.assertEqual(obj.cv_url,"https://drive.google.com/file/d/example/view")
        self.assertEqual(hr.get(PREFIX+"applications/").json()["results"][0]["cv_url"],obj.cv_url)
        for bad in ("http://drive.google.com/file/d/example/view","https://drive.google.com.evil.com/file","https://127.0.0.1/file"):
            self.assertEqual(self.intake("public/applications/",self.intake_data(vacancy=vacancy["id"],statement="A valid application statement.",cv_url=bad)).status_code,400)
        self.assertEqual(self.e.get(PREFIX+"applications/").status_code,403)
        self.assertEqual(hr.get(PREFIX+"applications/").json()["results"][0]["id"],str(obj.pk))
        self.assertEqual(post(hr,f"applications/{obj.pk}/",{"version":1,"status":"reviewing"},method="patch").status_code,200)
        self.action(reviewer,vacancy,"archive")
        with patch("business.intake.verify_turnstile",return_value=True):
            self.assertEqual(self.intake("public/applications/",self.intake_data(vacancy=vacancy["id"],statement="A valid application statement.",cv_url="https://drive.google.com/file/d/example/view")).status_code,404)

    def test_invalid_privacy_version_and_oversized_payload(self):
        with patch("business.intake.verify_turnstile") as verify:
            result=self.intake("public/enquiries/",self.intake_data(category="general",message="An enquiry message.",privacy_version="obsolete"))
            self.assertEqual(result.status_code,400)
            verify.assert_not_called()
        token=self.e.get("/api/v1/auth/csrf/").json()["csrf_token"]
        self.assertEqual(self.e.post(PREFIX+"content/",json.dumps({"body":"x"*140000}),content_type="application/json",HTTP_X_CSRFTOKEN=token).status_code,413)

    @override_settings(MAYPORT_BUSINESS_ENABLED=False)
    def test_business_feature_gate(self):
        self.assertEqual(self.public.get(PREFIX+"public/content/news/").status_code,404)
        self.assertEqual(self.e.get(PREFIX+"content/").status_code,404)

    @override_settings(MAYPORT_PUBLIC_INTAKE_ENABLED=False)
    def test_public_intake_feature_gate(self):
        self.assertEqual(self.public.get(PREFIX+"public/intake/csrf/").status_code,404)


class DatabaseIntegrityTests(TransactionTestCase):
    def test_revision_is_append_only_and_pointer_is_real(self):
        user=account(User.Role.EDITOR,"communications")
        with transaction.atomic():
            item=Content.objects.create(kind="news",slug="immutable",department="communications",created_by=user)
            row=Revision.objects.create(item=item,number=1,title="Original",body="Original",author=user)
        with self.assertRaises(DatabaseError),transaction.atomic():
            Revision.objects.filter(pk=row.pk).update(title="Changed")
        with self.assertRaises(DatabaseError),transaction.atomic():
            Revision.objects.filter(pk=row.pk).delete()
        with self.assertRaises(IntegrityError),transaction.atomic():
            Content.objects.filter(pk=item.pk).update(revision=2)
        row.refresh_from_db()
        self.assertEqual(row.title,"Original")


    def test_business_audit_is_append_only(self):
        event=BusinessEvent.objects.create(action="test_event",object_kind="content",object_id=uuid4(),department="communications")
        with self.assertRaises(DatabaseError),transaction.atomic():
            BusinessEvent.objects.filter(pk=event.pk).update(action="changed")
        with self.assertRaises(DatabaseError),transaction.atomic():
            BusinessEvent.objects.filter(pk=event.pk).delete()
        self.assertEqual(BusinessEvent.objects.get(pk=event.pk).action,"test_event")


@override_settings(MAYPORT_BUSINESS_ENABLED=True,MAYPORT_AUTH_ENABLED=True)
class ConcurrentWorkflowTests(TransactionTestCase):
    def test_two_reviewers_cannot_commit_same_version(self):
        from concurrent.futures import ThreadPoolExecutor
        from threading import Barrier
        from django.db import close_old_connections

        editor=account(User.Role.EDITOR,"communications")
        clients=[browser(account(User.Role.APPROVER,"communications")) for _ in range(2)]
        with transaction.atomic():
            item=Content.objects.create(kind="news",slug="concurrent",department="communications",created_by=editor,state="review")
            Revision.objects.create(item=item,number=1,title="Review",body="Review",author=editor)
        barrier=Barrier(2)

        def attempt(client):
            close_old_connections()
            try:
                barrier.wait(timeout=10)
                response=post(client,f"content/{item.pk}/actions/",{"version":1,"action":"approve"})
                return response.status_code
            finally:
                close_old_connections()

        with ThreadPoolExecutor(max_workers=2) as pool:
            results=list(pool.map(attempt,clients))
        self.assertEqual(sorted(results),[200,409])
        item.refresh_from_db()
        self.assertEqual(item.state,"approved")
        self.assertEqual(item.version,2)
        self.assertEqual(BusinessEvent.objects.filter(object_id=item.pk,action="content_approve").count(),1)


class FileIntegrityTests(TestCase):
    def test_valid_stream_and_invalid_size_digest_signature(self):
        import hashlib
        from io import BytesIO
        from .file_integrity import inspect_stream, InvalidAsset
        body=b"%PDF-1.7\nsynthetic-test"
        correct={"expected_size":len(body),"expected_sha256":hashlib.sha256(body).hexdigest(),"mime_type":"application/pdf"}
        self.assertEqual(inspect_stream(BytesIO(body),**correct)["size"],len(body))
        for changes in ({"expected_size":len(body)-1},{"expected_size":len(body)+1},{"expected_sha256":"0"*64},{"mime_type":"image/png"}):
            with self.subTest(changes=changes),self.assertRaises(InvalidAsset):
                inspect_stream(BytesIO(body),**(correct|changes))

    def test_stream_validation_is_not_a_scan(self):
        from .file_integrity import inspect_stream
        from io import BytesIO
        import hashlib
        data=b"%PDF-1.7\nsynthetic"
        verified=inspect_stream(BytesIO(data),expected_size=len(data),expected_sha256=hashlib.sha256(data).hexdigest(),mime_type="application/pdf")
        self.assertNotIn("clean",verified)
        self.assertNotIn("url",verified)
