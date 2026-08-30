import logging

from app.agents.booking_agent import booking_agent
from app.agents.conversation_memory import load_state, save_state
from app.agents.rag_agent import rag_agent
from app.agents.router_agent import route
from app.agents.salon_info_agent import salon_info_agent

logger = logging.getLogger(__name__)


def run_graph(query, user_id):
    state = load_state(user_id, query)
    logger.info("Running graph step=%s", state.get("step"))

    state = route(state)
    if state["intent"] == "booking":
        state = booking_agent(state)
    elif state["intent"] == "salon_info":
        state = salon_info_agent(state)
    else:
        state["response"] = (
            "I can only help with salon services, stylists, pricing, hours, location, "
            "and bookings. Please ask me something related to the salon."
        )

    save_state(user_id, state)
    logger.info("Graph completed intent=%s step=%s", state["intent"], state.get("step"))
    return state
