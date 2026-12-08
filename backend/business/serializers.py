from rest_framework import serializers
from .policy import DEPARTMENTS, KINDS, CATEGORY_DEPARTMENT


class StrictSerializer(serializers.Serializer):
    def to_internal_value(self, data):
        if not isinstance(data, dict) or set(data) - set(self.fields):
            raise serializers.ValidationError({"non_field_errors": ["Unexpected fields or invalid object."]})
        return super().to_internal_value(data)


class Snapshot(StrictSerializer):
    title = serializers.CharField(max_length=240)
    summary = serializers.CharField(max_length=1000, allow_blank=True, default="")
    body = serializers.CharField(max_length=60000, allow_blank=True)
    publication = serializers.JSONField(required=False, allow_null=True)
    closes_at = serializers.DateTimeField(required=False, allow_null=True, default=None)


class CreateContent(Snapshot):
    kind = serializers.ChoiceField(choices=KINDS)
    slug = serializers.SlugField(max_length=160)
    department = serializers.ChoiceField(choices=(*DEPARTMENTS,"all-staff"))


class ReviseContent(Snapshot):
    version = serializers.IntegerField(min_value=1)


class ContentAction(StrictSerializer):
    version = serializers.IntegerField(min_value=1)
    action = serializers.ChoiceField(choices=("submit","approve","return","publish","archive"))


class PageQuery(StrictSerializer):
    page = serializers.IntegerField(min_value=1, max_value=10000, default=1)


class Intake(StrictSerializer):
    name = serializers.CharField(min_length=2,max_length=160)
    email = serializers.EmailField(max_length=320)
    phone = serializers.CharField(max_length=40,allow_blank=True,default="")
    privacy_version = serializers.CharField(max_length=40)
    turnstile_token = serializers.CharField(max_length=2048, trim_whitespace=False)

    def validate_email(self,value):
        return value.lower()


class EnquiryIntake(Intake):
    category = serializers.ChoiceField(choices=tuple(CATEGORY_DEPARTMENT))
    organisation = serializers.CharField(max_length=180,allow_blank=True,default="")
    message = serializers.CharField(min_length=10,max_length=5000)


class ApplicationIntake(Intake):
    vacancy = serializers.UUIDField()
    statement = serializers.CharField(min_length=10,max_length=5000)
    cv_url = serializers.CharField(max_length=2048)

    def validate_cv_url(self, value):
        from .media_metadata import public_https
        parsed = public_https(value)
        if parsed.hostname not in ("drive.google.com", "docs.google.com", "onedrive.live.com", "1drv.ms", "www.dropbox.com", "dropbox.com"):
            raise serializers.ValidationError("Use an authorised Google Drive, OneDrive or Dropbox file link.")
        return value


class EnquiryChange(StrictSerializer):
    version = serializers.IntegerField(min_value=1)
    status = serializers.ChoiceField(choices=("new","in_progress","resolved","closed"),required=False)
    assignee = serializers.UUIDField(required=False,allow_null=True)

    def validate(self,data):
        if "status" not in data and "assignee" not in data:
            raise serializers.ValidationError("No change requested.")
        return data


class ApplicationChange(StrictSerializer):
    version = serializers.IntegerField(min_value=1)
    status = serializers.ChoiceField(choices=("reviewing","shortlisted","rejected","closed"))


class RegisterAsset(StrictSerializer):
    department = serializers.ChoiceField(choices=DEPARTMENTS)
    purpose = serializers.ChoiceField(choices=("media","document","staff"))
    filename = serializers.RegexField(regex=r"\A[A-Za-z0-9][A-Za-z0-9 _.-]{0,175}\.[A-Za-z0-9]{2,4}\Z",max_length=180)
    mime_type = serializers.ChoiceField(choices=("image/jpeg","image/png","application/pdf"))
    size = serializers.IntegerField(min_value=1,max_value=10485760)
    sha256 = serializers.RegexField(regex=r"\A[0-9a-f]{64}\Z")

    def validate(self,data):
        ext = data["filename"].rsplit(".",1)[-1].lower()
        allowed = {"image/jpeg":{"jpg","jpeg"},"image/png":{"png"},"application/pdf":{"pdf"}}
        if ext not in allowed[data["mime_type"]] or ".." in data["filename"]:
            raise serializers.ValidationError("Unsupported file declaration.")
        return data
