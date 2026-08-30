import logging

from app.agents.intent_classifier import classify_intent

logger = logging.getLogger(__name__)

BOOKING_STEPS = {
    "AWAIT_DATE",
    "AWAIT_SERVICE",
    "AWAIT_SUBSERVICE",
    "AWAIT_STYLIST_SELECTION",
    "AWAIT_SLOT_SELECTION",
    "CONFIRM_BOOKING",
}


def route(state):
    if state.get("step") in BOOKING_STEPS:
        state["intent"] = "booking"
        state["intent_confidence"] = 1.0
        logger.info("Continuing booking workflow step=%s", state["step"])
        return state

    result = classify_intent(state["query"])
    state["intent"] = result["intent"]
    state["intent_confidence"] = result["confidence"]
    state["relevance_score"] = result.get("relevance_score", result["confidence"])
    state["action"] = result["action"]
    logger.info(
        "Router selected intent=%s action=%s confidence=%.2f relevance=%.2f",
        state["intent"],
        state["action"],
        state["intent_confidence"],
        state["relevance_score"],
    )
    return state
