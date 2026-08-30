import logging
from datetime import datetime, timedelta

from app.agents.booking_details_extractor import extract_booking_details, normalize_time
from app.services.booking_service import create_booking, get_available_slots, get_available_stylists
from app.services.salon_service import get_services

logger = logging.getLogger(__name__)

YES_RESPONSES = {"confirm", "confirmed", "yes", "y", "ok", "okay", "sure"}


def _extract_date(query):
    return extract_booking_details(query, required_fields=("date",))["date"]


def _as_list(payload, keys):
    if isinstance(payload, list):
        return payload
    if isinstance(payload, dict):
        for key in keys:
            if isinstance(payload.get(key), list):
                return payload[key]
    return []


def _stylist_id(stylist):
    return stylist.get("stylistId") or stylist.get("id")


def _stylist_name(stylist):
    return stylist.get("name") or stylist.get("stylistName") or str(_stylist_id(stylist))


def _service_name(service):
    return (
        service.get("serviceName")
        or service.get("name")
        or service.get("serviceType")
        or service.get("title")
    )


def _service_price(service):
    price = service.get("price") or service.get("amount") or service.get("cost")
    if price in (None, ""):
        return None
    return f"INR {price}"


def _format_services(services):
    lines = ["| No. | Service | Price |", "| --- | --- | --- |"]
    for index, service in enumerate(services, start=1):
        name = _service_name(service) or "Salon service"
        price = _service_price(service) or "Ask at booking"
        lines.append(f"| {index} | {name} | {price} |")
    return "\n".join(lines)


def _get_subservices(service):
    for key in ("subservices", "subServices", "sub_services", "options", "variants", "children"):
        value = service.get(key)
        if isinstance(value, list):
            return [item for item in value if item]
        if isinstance(value, dict):
            return [item for item in value.values() if item]
    return []


def _subservice_name(subservice):
    if isinstance(subservice, str):
        return subservice
    return (
        subservice.get("subServiceName")
        or subservice.get("subserviceName")
        or subservice.get("serviceName")
        or subservice.get("name")
        or subservice.get("title")
    )


def _subservice_price(subservice):
    if isinstance(subservice, str):
        return None
    price = subservice.get("price") or subservice.get("amount") or subservice.get("cost")
    if price in (None, ""):
        return None
    return f"INR {price}"


def _format_subservices(subservices):
    lines = ["| No. | Subservice | Price |", "| --- | --- | --- |"]
    for index, subservice in enumerate(subservices, start=1):
        name = _subservice_name(subservice) or "Subservice"
        price = _subservice_price(subservice) or "Ask at booking"
        lines.append(f"| {index} | {name} | {price} |")
    return "\n".join(lines)


def _find_service(query, services):
    normalized = query.strip().lower()
    if normalized.isdigit():
        index = int(normalized) - 1
        if 0 <= index < len(services):
            return services[index]
    for service in services:
        name = _service_name(service)
        if not name:
            continue
        if normalized == name.lower():
            return service
    return None


def _find_subservice(query, subservices):
    normalized = query.strip().lower()
    if normalized.isdigit():
        index = int(normalized) - 1
        if 0 <= index < len(subservices):
            return subservices[index]
    for subservice in subservices:
        name = _subservice_name(subservice)
        if name and normalized == name.lower():
            return subservice
    return None


def _ensure_services(state):
    services = state.get("options", {}).get("services")
    if services:
        return services
    services = _as_list(get_services(), ("services", "data", "content", "items"))
    state.setdefault("options", {})["services"] = services
    return services


def _ask_service(state):
    services = _ensure_services(state)
    state["step"] = "AWAIT_SERVICE"
    if not services:
        state["response"] = "I could not load the service table right now. Please try booking again shortly."
        return state
    state["response"] = (
        "Please choose a service from this table before we continue with booking:\n\n"
        f"{_format_services(services)}"
    )
    return state


def _ask_subservice(state, selected_service):
    subservices = _get_subservices(selected_service)
    state.setdefault("options", {})["subservices"] = subservices
    state["step"] = "AWAIT_SUBSERVICE"
    if subservices:
        state["response"] = (
            f"Great, you chose {_service_name(selected_service)}.\n\n"
            "Which subservice would you like?\n\n"
            f"{_format_subservices(subservices)}"
        )
    else:
        state["response"] = (
            f"Great, you chose {_service_name(selected_service)}. "
            "Which subservice would you like for this booking?"
        )
    return state


def _slots_from(stylist):
    slots = stylist.get("availableSlots") or stylist.get("slots") or []
    return [normalized for slot in slots if (normalized := _normalize_slot(slot))]


def _normalize_slot(slot):
    value = slot.get("startTime") if isinstance(slot, dict) else slot
    return normalize_time(str(value))


def _format_stylists(stylists):
    if not stylists:
        return "No stylists are available on that date. Please choose another date."
    lines = [f"- {_stylist_name(stylist)}" for stylist in stylists]
    return "Available stylists:\n" + "\n".join(lines) + "\nPlease choose a stylist."


def _find_stylist(query, stylists):
    normalized = query.strip().lower()
    for stylist in stylists:
        if normalized in {_stylist_name(stylist).lower(), str(_stylist_id(stylist)).lower()}:
            return stylist
    return None


def _calculate_end_time(start_time):
    parsed = datetime.strptime(start_time, "%H:%M")
    return (parsed + timedelta(hours=1)).strftime("%H:%M")


def _reset_workflow(state):
    state["step"] = None
    state["options"] = {}
    state["selected_stylist"] = None
    state["selected_slot"] = None
    state["booking_context"] = {"date": None, "service": None, "subservice": None}


def _load_stylists(state):
    date = state["booking_context"]["date"]
    stylists = _as_list(get_available_stylists(date), ("stylists", "data", "content"))
    state["options"] = {"stylists": stylists}
    if not stylists:
        state["step"] = "AWAIT_DATE"
    else:
        state["step"] = "AWAIT_STYLIST_SELECTION"
    state["response"] = _format_stylists(stylists)
    return state


def booking_agent(state):
    step = state.get("step")
    query = state["query"].strip()
    context = state.setdefault("booking_context", {"date": None, "service": None, "subservice": None})
    logger.info("Booking workflow step=%s action=%s", step, state.get("action"))

    try:
        if step is None:
            if not context.get("service"):
                return _ask_service(state)
            if not context.get("subservice"):
                selected_service = state.get("options", {}).get("selected_service")
                return _ask_subservice(state, selected_service or {"serviceName": context["service"]})
            context["date"] = context.get("date") or _extract_date(query)
            if not context["date"]:
                state["step"] = "AWAIT_DATE"
                state["response"] = "Which date would you like to book? Please use YYYY-MM-DD."
                return state
            return _load_stylists(state)

        if step == "AWAIT_DATE":
            context["date"] = _extract_date(query)
            if not context["date"]:
                state["response"] = "Please enter a valid date in YYYY-MM-DD format."
                return state
            if not context.get("service"):
                return _ask_service(state)
            if not context.get("subservice"):
                selected_service = state.get("options", {}).get("selected_service")
                return _ask_subservice(state, selected_service or {"serviceName": context["service"]})
            return _load_stylists(state)

        if step == "AWAIT_SERVICE":
            services = _ensure_services(state)
            if not services:
                state["response"] = "I could not load the service table right now. Please try booking again shortly."
                return state

            if not query:
                state["response"] = "Please choose one of the services from the table."
                return state

            if query.lower() in YES_RESPONSES and not context.get("service"):
                state["response"] = "Please choose one of the services from the table."
                return state

            selected_service = _find_service(query, services)
            if not selected_service:
                state["response"] = (
                    "Please choose a service exactly from the table before booking:\n\n"
                    f"{_format_services(services)}"
                )
                return state

            context["service"] = _service_name(selected_service)
            state.setdefault("options", {})["selected_service"] = selected_service
            return _ask_subservice(state, selected_service)

        if step == "AWAIT_SUBSERVICE":
            subservices = state.get("options", {}).get("subservices", [])
            if subservices:
                selected_subservice = _find_subservice(query, subservices)
                if not selected_subservice:
                    state["response"] = (
                        "Please choose a subservice from this table:\n\n"
                        f"{_format_subservices(subservices)}"
                    )
                    return state
                context["subservice"] = _subservice_name(selected_subservice)
            else:
                if not query or query.lower() in YES_RESPONSES:
                    state["response"] = "Please tell me which subservice you want for this booking."
                    return state
                context["subservice"] = query

            if not context.get("date"):
                state["step"] = "AWAIT_DATE"
                state["response"] = "Great. Which date would you like to book? Please use YYYY-MM-DD."
                return state

            return _load_stylists(state)

        if step == "AWAIT_STYLIST_SELECTION":
            stylist = _find_stylist(query, state.get("options", {}).get("stylists", []))
            if not stylist:
                state["response"] = "Please choose one of the available stylists."
                return state
            state["selected_stylist"] = stylist
            slots = _slots_from(stylist)
            if not slots:
                slots = _as_list(
                    get_available_slots(_stylist_id(stylist), context["date"]),
                    ("slots", "availableSlots", "data", "content"),
                )
                slots = [normalized for slot in slots if (normalized := _normalize_slot(slot))]
            state["options"]["slots"] = slots
            if not slots:
                state["response"] = "That stylist has no available slots. Please choose another stylist."
                return state
            state["step"] = "AWAIT_SLOT_SELECTION"
            state["response"] = f"{_stylist_name(stylist)} is available at:\n" + "\n".join(f"- {slot}" for slot in slots)
            return state

        if step == "AWAIT_SLOT_SELECTION":
            selected_slot = extract_booking_details(query, required_fields=("time",))["time"]
            if selected_slot not in state.get("options", {}).get("slots", []):
                state["response"] = "Please choose one of the available time slots."
                return state
            state["selected_slot"] = selected_slot
            state["step"] = "CONFIRM_BOOKING"
            state["response"] = (
                f"Confirm {context['service']} - {context['subservice']} with "
                f"{_stylist_name(state['selected_stylist'])} at {selected_slot}?"
            )
            return state

        if step == "CONFIRM_BOOKING":
            if query.lower() not in YES_RESPONSES:
                state["response"] = "Booking cancelled."
                _reset_workflow(state)
                return state
            payload = {
                "userId": state.get("user_id"),
                "stylistId": _stylist_id(state["selected_stylist"]),
                "date": context["date"],
                "startTime": state["selected_slot"],
                "endTime": _calculate_end_time(state["selected_slot"]),
                "serviceType": f"{context['service']} - {context['subservice']}",
            }
            logger.info(
                "Creating booking stylist_id=%s date=%s start_time=%s service=%s",
                payload["stylistId"],
                payload["date"],
                payload["startTime"],
                payload["serviceType"],
            )
            state.setdefault("data", {})["booking"] = create_booking(payload)
            state["response"] = "Booking confirmed successfully!"
            _reset_workflow(state)
            return state
    except Exception:
        logger.exception("Booking workflow failed step=%s", step)
        state["response"] = "I could not complete the booking request. Please try again shortly."
        return state

    logger.error("Unknown booking workflow step=%s", step)
    state["response"] = "I could not continue that booking. Please start again."
    _reset_workflow(state)
    return state
