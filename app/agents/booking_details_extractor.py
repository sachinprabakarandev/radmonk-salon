import json
import logging
import re
from datetime import date, datetime, timedelta

from app.llm.groq_client import generate_response

logger = logging.getLogger(__name__)

ISO_DATE_PATTERN = re.compile(r"\b\d{4}-\d{2}-\d{2}\b")
TIME_PATTERN = re.compile(r"\b(?:[01]?\d|2[0-3])(?::[0-5]\d)?\s*(?:a\.?m\.?|p\.?m\.?)?\b", re.IGNORECASE)


def _parse_json(response):
    cleaned = response.replace("```json", "").replace("```", "").strip()
    return json.loads(cleaned)


def _valid_iso_date(value):
    if not value:
        return None
    try:
        return datetime.strptime(str(value), "%Y-%m-%d").date().isoformat()
    except ValueError:
        return None


def _deterministic_date(query, today):
    normalized = query.lower()
    match = ISO_DATE_PATTERN.search(normalized)
    if match:
        return _valid_iso_date(match.group())
    if "day after tomorrow" in normalized or "day after tmrw" in normalized:
        return (today + timedelta(days=2)).isoformat()
    if "tomorrow" in normalized or "tmrw" in normalized:
        return (today + timedelta(days=1)).isoformat()
    if "today" in normalized:
        return today.isoformat()
    return None


def normalize_time(value):
    if not value:
        return None
    match = TIME_PATTERN.search(str(value).strip())
    if not match:
        return None

    raw = re.sub(r"\.", "", match.group()).strip().upper()
    formats = ("%I:%M %p", "%I %p", "%H:%M", "%H")
    for time_format in formats:
        try:
            return datetime.strptime(raw, time_format).strftime("%H:%M")
        except ValueError:
            continue
    return None


def extract_booking_details(query, today=None, required_fields=("date", "time")):
    today = today or date.today()
    fallback = {
        "date": _deterministic_date(query, today),
        "time": normalize_time(query),
    }
    if all(fallback[field] for field in required_fields):
        return fallback

    prompt = f"""
Extract booking details from the user's salon appointment message.
Today's date is {today.isoformat()}.
Resolve relative dates such as tomorrow, day after tomorrow, next Friday, and
this weekend into an exact YYYY-MM-DD date.
Resolve times such as 10 AM, 2 pm, and half past 3 into exact 24-hour HH:MM.
If a value is not present, return null for that value.
Return only JSON in this format:
{{"date": "YYYY-MM-DD or null", "time": "HH:MM or null"}}

User message: {query}
""".strip()

    try:
        parsed = _parse_json(generate_response(prompt, response_format={"type": "json_object"}))
        return {
            "date": _valid_iso_date(parsed.get("date")) or fallback["date"],
            "time": normalize_time(parsed.get("time")) or fallback["time"],
        }
    except Exception:
        logger.exception("Booking detail extraction failed; using deterministic fallback")
        return fallback
