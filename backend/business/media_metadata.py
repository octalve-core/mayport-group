"""Validated public publication links, bound to immutable content revisions."""
import json
import re
from urllib.parse import urlsplit, parse_qs
from rest_framework.exceptions import ValidationError

PREFIX = "MAYPORT_MEDIA_V1\n"
LANGUAGES = ("en", "fr", "ar", "pt", "es", "zh", "ha", "yo", "ig", "other")


def public_https(value):
    if not isinstance(value, str) or len(value) > 2048 or any(c.isspace() or ord(c) < 32 or c == chr(92) for c in value):
        raise ValidationError("Enter a public HTTPS link.")
    try:
        u = urlsplit(value)
        host = u.hostname or ""
        if u.scheme != "https" or u.username is not None or u.password is not None or u.port not in (None, 443):
            raise ValueError()
        if not re.fullmatch(r"[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,63}", host):
            raise ValueError()
        if host.endswith((".local", ".localhost", ".internal", ".test", ".invalid", ".example")):
            raise ValueError()
    except (ValueError, UnicodeError):
        raise ValidationError("Use a public HTTPS address without credentials or a nonstandard port.")
    return u


def youtube_id(value):
    u = public_https(value)
    parts = u.path.strip("/").split("/")
    video = ""
    if u.hostname == "youtu.be" and len(parts) == 1:
        video = parts[0]
    elif u.hostname in ("youtube.com", "www.youtube.com", "m.youtube.com", "www.youtube-nocookie.com"):
        if u.path == "/watch":
            values = parse_qs(u.query).get("v", [])
            video = values[0] if len(values) == 1 else ""
        elif len(parts) == 2 and parts[0] in ("embed", "shorts", "live"):
            video = parts[1]
    if not re.fullmatch(r"[A-Za-z0-9_-]{11}", video):
        raise ValidationError("Enter a YouTube video link, not a channel or playlist.")
    return video


def normalize(kind, metadata):
    if not isinstance(metadata, dict) or set(metadata) - {"url", "language", "category", "featured", "display_order", "cover", "location"}:
        raise ValidationError("Invalid publication metadata.")
    if kind not in ("media", "document", "news", "vacancy"):
        raise ValidationError("Publication metadata is only available for news, media, documents and vacancies.")
    url = metadata.get("url")
    language = metadata.get("language", "en")
    category = metadata.get("category", "")
    featured = metadata.get("featured", False)
    order = metadata.get("display_order", 0)
    if language not in LANGUAGES or not isinstance(category, str) or len(category) > 80 or type(featured) is not bool or type(order) is not int or not 0 <= order <= 10000:
        raise ValidationError("Invalid language, category, featured status or display order.")
    cover = metadata.get("cover")
    covers = {"news": ("default", "operations", "marine", "safety"), "media": ("default", "operations", "marine"), "document": ("default", "capability", "policy"), "vacancy": ()}
    if cover is not None and cover not in covers[kind]:
        raise ValidationError("Invalid cover selection.")
    if kind == "media":
        url = "https://www.youtube.com/watch?v=" + youtube_id(url)
    elif kind == "document":
        public_https(url)
    else:
        if url not in (None, ""):
            raise ValidationError("News and vacancy records do not accept a publication URL.")
        url = ""
    result = {"url": url, "language": language, "category": category.strip(), "featured": featured, "display_order": order}
    if "location" in metadata:
        location = metadata["location"]
        if kind != "vacancy" or not isinstance(location, str) or len(location) > 160:
            raise ValidationError("Invalid job location.")
        result["location"] = location.strip()
    if cover is not None:
        result["cover"] = cover
    return result


def encode_body(kind, body, metadata):
    if body.startswith(PREFIX):
        raise ValidationError("Reserved publication format.")
    if kind in ("news", "vacancy") and not body.strip():
        raise ValidationError("Article body is required.")
    if metadata is None:
        if not body.strip():
            raise ValidationError("Body is required.")
        return body
    return PREFIX + json.dumps({"body": body, "metadata": normalize(kind, metadata)}, ensure_ascii=False, separators=(",", ":"))


def decode_body(kind, body):
    if kind not in ("media", "document", "news", "vacancy") or not body.startswith(PREFIX):
        return body, None
    try:
        value = json.loads(body[len(PREFIX):])
        if not isinstance(value, dict) or set(value) != {"body", "metadata"} or not isinstance(value["body"], str):
            raise ValueError()
        return value["body"], normalize(kind, value["metadata"])
    except (TypeError, ValueError, ValidationError, KeyError):
        return "", None
