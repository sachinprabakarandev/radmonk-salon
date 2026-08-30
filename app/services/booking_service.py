import requests

from app.config.settings import SPRING_BOOT_BASE_URL

SPRING_BOOT_URL = SPRING_BOOT_BASE_URL


# ==========================================
# GET AVAILABLE SLOTS
# ==========================================
def get_available_slots(stylist_id, date):

    response = requests.get(
        f"{SPRING_BOOT_URL}/api/bookings/slots",
        params={
            "stylistId": stylist_id,
            "date": date
        },
        timeout=15
    )

    response.raise_for_status()

    return response.json()


# ==========================================
# GET AVAILABLE STYLISTS
# ==========================================
def get_available_stylists(date):
    print(
        f"Calling Spring Boot: "
        f"{SPRING_BOOT_URL}/api/bookings/stylists/availability"
    )


    response = requests.get(
        f"{SPRING_BOOT_URL}/api/bookings/stylists/availability",
        params={
            "date": date
        },
        timeout=5
    )

    response.raise_for_status()

    return response.json()


# ==========================================
# CREATE BOOKING
# ==========================================
def create_booking(payload):

    response = requests.post(
        f"{SPRING_BOOT_URL}/api/bookings",
        json=payload,
        timeout=5
    )

    response.raise_for_status()

    return response.json()