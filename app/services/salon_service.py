import os

import requests

from app.config.settings import SPRING_BOOT_BASE_URL

SERVICES_PATH = os.getenv("SALON_SERVICES_PATH", "/api/services")


def _as_list(payload):
    if isinstance(payload, list):
        return payload
    if isinstance(payload, dict):
        for key in ("services", "data", "content", "items"):
            if isinstance(payload.get(key), list):
                return payload[key]
    return []


def get_services():
    response = requests.get(
        f"{SPRING_BOOT_BASE_URL}{SERVICES_PATH}",
        timeout=5,
    )
    response.raise_for_status()
    return _as_list(response.json())
