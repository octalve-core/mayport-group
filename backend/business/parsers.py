"""Bound private JSON parsing before deserializing untrusted request bodies."""
import json
from rest_framework.parsers import JSONParser
from rest_framework.exceptions import ParseError, APIException


class PayloadTooLarge(APIException):
    status_code = 413
    default_detail = "Request body is too large."


class BoundedJSONParser(JSONParser):
    def parse(self, stream, media_type=None, parser_context=None):
        raw=stream.read(131073)
        if len(raw)>131072:
            raise PayloadTooLarge()
        try:
            def invalid_constant(value):
                raise ValueError("Non-finite JSON number")
            return json.loads(raw.decode("utf-8"),parse_constant=invalid_constant)
        except (ValueError,UnicodeError,RecursionError) as exc:
            raise ParseError("Invalid JSON.") from exc
