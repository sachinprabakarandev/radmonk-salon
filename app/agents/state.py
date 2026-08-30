def create_state(query, user_id=None):

    return {
        "query": query,

        "intent": None,
        "intent_confidence": 0.0,
        "relevance_score": 0.0,
        "action": None,

        "response": "",

        "step": None,

        "options": {},

        "selected_stylist": None,
        "selected_slot": None,

        "user_id": user_id,

        "booking_context": {
            "date": None,
            "service": None,
            "subservice": None
        },

        "data": {}
    }
