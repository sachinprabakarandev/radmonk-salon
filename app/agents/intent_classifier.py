from app.llm.groq_client import generate_response
import json


def classify_intent(query):
    system_prompt = """
You are Luxe Salon's assistant. 
If the intent is 'salon_info', answer questions about pricing, services, stylists, hours, or location clearly and concisely.
If the intent is 'booking', guide the user to provide a preferred date and time.
If the intent is 'general', politely decline and redirect to salon topics.
Never ask for a date unless the user is booking an appointment.
"""

    prompt = f"""
{system_prompt}

You are the intent classifier for a salon booking chatbot. Guardrails are enabled.
Classify the user query into exactly one of: booking, salon_info, general.
Also calculate a relevance_score from 0.0 to 1.0 for how related the query is to
Luxe Salon operations or starting a salon booking conversation.

Only classify as booking or salon_info when the query is clearly about this salon,
its services, stylists, prices, opening hours, location, appointments, availability,
slots, cancellations, rescheduling, booking history, or salon visit planning.

Greetings or conversation starters like "hi", "hello", "hey", "good morning", or
"I want to start" should be salon_info with action "greeting" because the chatbot
should welcome the user and show salon services with prices.

Any unrelated request must be classified as general immediately. This includes
math, coding, essays, recipes, health advice, politics, news, entertainment,
personal advice, and any topic outside salon operations. Do not answer the query.

BOOKING:
- book appointment
- stylist availability
- available stylists
- available slots
- reschedule booking
- cancel booking
- booking history or previous bookings

SALON_INFO:
- pricing
- opening hours
- location
- services
- stylist specialties
- salon policies

GENERAL:
- everything else, especially non-salon questions

Return ONLY JSON.

Example:

{{
    "intent":"booking",
    "confidence":0.98,
    "relevance_score":0.98,
    "action":"check_availability"
}}

Query:
{query}
"""

    response = generate_response(prompt)
    print("\n====================")
    print("RAW LLM RESPONSE:")
    print(response)
    print("====================\n")

    try:
        response = response.replace("```json", "")
        response = response.replace("```", "")
        response = response.strip()

        parsed = json.loads(response)
        parsed["intent"] = str(parsed.get("intent", "general")).strip().lower()
        parsed["action"] = str(parsed.get("action", "general")).strip().lower()
        parsed["confidence"] = float(parsed.get("confidence", 0.5))
        parsed["relevance_score"] = float(parsed.get("relevance_score", parsed["confidence"]))

        print("PARSED JSON:", parsed)
        return parsed

    except Exception as e:
        print("JSON PARSE ERROR:", e)
        print("RAW RESPONSE:")
        print(response)

        return {
            "intent": "general",
            "confidence": 0.5,
            "relevance_score": 0.0,
            "action": "general"
        }
