import logging

from app.agents.rag_agent import rag_agent
from app.services.salon_service import get_services

logger = logging.getLogger(__name__)


def _service_name(service):
    return (
        service.get("serviceName")
        or service.get("name")
        or service.get("serviceType")
        or service.get("title")
        or "Salon service"
    )


def _service_price(service):
    price = service.get("price") or service.get("amount") or service.get("cost")
    if price in (None, ""):
        return None
    return f"INR {price}"


def _format_services(services):
    lines = ["| No. | Service | Price |", "| --- | --- | --- |"]
    for index, service in enumerate(services, start=1):
        name = _service_name(service)
        price = _service_price(service) or "Ask at booking"
        lines.append(f"| {index} | {name} | {price} |")
    return "\n".join(lines)


def salon_info_agent(state):
    logger.info("Handling salon information action=%s", state.get("action"))

    if state.get("action") == "greeting":
        try:
            services = get_services()
        except Exception:
            logger.exception("Could not load salon services")
            state["response"] = (
                "Welcome to Vividus Salon. I could not load the service menu right now, "
                "but I can still help with salon details or booking."
            )
            return state

        if not services:
            state["response"] = (
                "Welcome to Vividus Salon. I do not have the service menu available yet, "
                "but I can help you choose a service or book an appointment."
            )
            return state

        state.setdefault("options", {})["services"] = services
        state["step"] = "AWAIT_SERVICE"
        state["response"] = (
            "Welcome to Vividus Salon.\n\n"
            "Here are our available services:\n\n"
            f"{_format_services(services)}\n\n"
            "Please choose a service from this table before we continue with booking."
        )
        return state

    return rag_agent(state)
