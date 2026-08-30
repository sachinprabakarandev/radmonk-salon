import logging

from groq import Groq

from app.config.settings import GROQ_API_KEY, GROQ_MODEL

logger = logging.getLogger(__name__)
client = Groq(api_key=GROQ_API_KEY)


def generate_response(prompt: str, response_format=None) -> str:
    try:
        kwargs = {
            "model": GROQ_MODEL,
            "messages": [{"role": "user", "content": prompt}],
        }
        if response_format is not None:
            kwargs["response_format"] = response_format
        response = client.chat.completions.create(
            **kwargs
        )
        return response.choices[0].message.content
    except Exception:
        logger.exception("Groq chat completion failed model=%s", GROQ_MODEL)
        raise
