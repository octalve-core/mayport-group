import uuid
from django.db import models

class Content(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    kind = models.CharField(max_length=20)
    slug = models.SlugField(max_length=160)
    department = models.CharField(max_length=120)
    state = models.CharField(max_length=20, default="draft")
    revision = models.PositiveIntegerField(default=1)
    version = models.PositiveIntegerField(default=1)
    published_version = models.PositiveIntegerField(null=True, blank=True)
    published_at = models.DateTimeField(null=True, blank=True)
    created_by = models.ForeignKey("accounts.User", on_delete=models.PROTECT, related_name="created_content")
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["kind", "slug"], name="biz_content_kind_slug"),
            models.CheckConstraint(condition=models.Q(kind__in=["page","service","project","news","media","document","vacancy","staff"]), name="biz_content_kind_valid"),
            models.CheckConstraint(condition=models.Q(department__in=["corporate","communications","operations","hse","hr","procurement","general"]) | models.Q(kind="staff", department="all-staff"), name="biz_content_department_valid"),
            models.CheckConstraint(condition=~models.Q(kind="vacancy") | models.Q(department="hr"), name="biz_vacancy_hr_only"),
            models.CheckConstraint(condition=models.Q(state__in=["draft","review","approved","published","archived"]), name="biz_content_state_valid"),
            models.CheckConstraint(condition=models.Q(revision__gte=1, version__gte=1), name="biz_content_versions_positive"),
            models.CheckConstraint(condition=models.Q(published_version__isnull=True, published_at__isnull=True) | models.Q(published_version__isnull=False, published_version__gte=1, published_version__lte=models.F("revision"), published_at__isnull=False), name="biz_content_publication_valid"),
            models.CheckConstraint(condition=~models.Q(state="archived") | models.Q(published_version__isnull=True), name="biz_archived_not_public"),
        ]


class Revision(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    item = models.ForeignKey("business.Content", on_delete=models.PROTECT, related_name="revisions")
    number = models.PositiveIntegerField()
    title = models.CharField(max_length=240)
    summary = models.CharField(max_length=1000, blank=True)
    body = models.TextField()
    closes_at = models.DateTimeField(null=True, blank=True)
    author = models.ForeignKey("accounts.User", on_delete=models.PROTECT, related_name="business_revisions")
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["item","number"], name="biz_revision_item_number"),
            models.UniqueConstraint(fields=["item","id"], name="biz_revision_item_id"),
            models.CheckConstraint(condition=models.Q(number__gte=1), name="biz_revision_positive"),
        ]


class Enquiry(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    category = models.CharField(max_length=20)
    department = models.CharField(max_length=120)
    name = models.CharField(max_length=160)
    email = models.EmailField(max_length=320)
    phone = models.CharField(max_length=40, blank=True)
    organisation = models.CharField(max_length=180, blank=True)
    message = models.TextField()
    status = models.CharField(max_length=20, default="new")
    version = models.PositiveIntegerField(default=1)
    assignee = models.ForeignKey("accounts.User", on_delete=models.PROTECT, null=True, blank=True, related_name="business_enquiries")
    privacy_version = models.CharField(max_length=40)
    submitted_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        constraints = [
            models.CheckConstraint(condition=models.Q(status__in=["new","in_progress","resolved","closed"]), name="biz_enquiry_status_valid"),
            models.CheckConstraint(condition=models.Q(category__in=["service","partnership","vendor","media","career","general"]), name="biz_enquiry_category_valid"),
        ]


class Application(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    vacancy = models.ForeignKey("business.Content", on_delete=models.PROTECT, related_name="applications")
    vacancy_revision = models.ForeignKey("business.Revision", on_delete=models.PROTECT, related_name="applications")
    department = models.CharField(max_length=120)
    name = models.CharField(max_length=160)
    email = models.EmailField(max_length=320)
    phone = models.CharField(max_length=40, blank=True)
    statement = models.TextField()
    cv_url = models.URLField(max_length=2048, blank=True, default="")
    status = models.CharField(max_length=20, default="received")
    version = models.PositiveIntegerField(default=1)
    privacy_version = models.CharField(max_length=40)
    submitted_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        constraints = [
            models.CheckConstraint(condition=models.Q(status__in=["received","reviewing","shortlisted","rejected","closed"]), name="biz_application_status_valid"),
        ]


class Asset(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    department = models.CharField(max_length=120)
    purpose = models.CharField(max_length=20)
    filename = models.CharField(max_length=180)
    mime_type = models.CharField(max_length=80)
    size = models.PositiveBigIntegerField()
    sha256 = models.CharField(max_length=64)
    object_key = models.CharField(max_length=180, unique=True)
    state = models.CharField(max_length=20, default="quarantined")
    created_by = models.ForeignKey("accounts.User", on_delete=models.PROTECT, related_name="business_assets")
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        constraints = [
            models.CheckConstraint(condition=models.Q(state__in=["quarantined","rejected"]), name="biz_asset_state_valid"),
            models.CheckConstraint(condition=models.Q(size__gte=1, size__lte=10485760), name="biz_asset_size_valid"),
            models.CheckConstraint(condition=models.Q(purpose__in=["media","document","staff"]), name="biz_asset_purpose_valid"),
        ]


class Notification(models.Model):
    department = models.CharField(max_length=120, db_index=True)
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    recipient = models.ForeignKey("accounts.User", on_delete=models.PROTECT, related_name="business_notifications")
    action = models.CharField(max_length=40)
    object_id = models.UUIDField()
    read_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)


class BusinessEvent(models.Model):
    department = models.CharField(max_length=120, blank=True, db_index=True)
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    actor = models.ForeignKey("accounts.User", on_delete=models.PROTECT, null=True, blank=True, related_name="business_events")
    action = models.CharField(max_length=40)
    object_kind = models.CharField(max_length=20)
    object_id = models.UUIDField()
    revision = models.PositiveIntegerField(null=True, blank=True)
    request_id = models.UUIDField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)


class LegacyImportReceipt(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    source_table = models.CharField(max_length=40)
    source_id = models.UUIDField()
    source_sha256 = models.CharField(max_length=64)
    source_reference = models.CharField(max_length=40, blank=True)
    source_consent_at = models.DateTimeField(null=True, blank=True)
    import_actor = models.ForeignKey("accounts.User", on_delete=models.PROTECT)
    imported_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["source_table","source_id"],name="biz_legacy_source_unique"),
        ]
