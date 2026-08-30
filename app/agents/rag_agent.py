import logging

from app.core.retriever import retrieve
from app.llm.groq_client import generate_response

logger = logging.getLogger(__name__)


def rag_agent(state):
    try:
        docs = retrieve(state["query"])
        context = "\n".join(docs)

        prompt = f"""
        You are a salon-only assistant for Vividus Salon. Guardrails are enabled.
        Answer only questions that are directly related to the salon, including services,
        stylists, pricing, hours, location, policies, availability, and booking support.
        Use only the salon context below. If the answer is not in the context, say you
        do not have that salon detail yet. If the question is unrelated to the salon,
        refuse briefly and invite the user to ask about salon services or bookings.

        Salon context:
        {context}

        Question: {state['query']}
        """.strip()

        state["response"] = generate_response(prompt)
    except Exception:
        logger.exception("RAG response generation failed")
        state["response"] = "I could not retrieve that salon information. Please try again shortly."
    return state
