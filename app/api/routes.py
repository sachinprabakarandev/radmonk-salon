import logging
from fastapi import APIRouter

from app.agents.conversation_memory import clear_user_sessions, start_user_session
from app.api.schemas import (
    ChatLogoutRequest,
    ChatLogoutResponse,
    ChatRequest,
    ChatResponse,
    ChatSessionStartRequest,
    ChatSessionStartResponse,
)
from app.graph.langgraph_builder import run_graph

logger = logging.getLogger(__name__)
router = APIRouter()

@router.post("/chat", response_model=ChatResponse)
def chat(req: ChatRequest):
    state = run_graph(req.query, user_id=req.user_id)
    return {"response": state["response"]}

@router.post("/chat/session/start", response_model=ChatSessionStartResponse)
def chat_session_start(req: ChatSessionStartRequest):
    start_user_session(req.user_id)
    logger.info("Started chatbot conversation session")
    return {"started": True}

@router.post("/chat/logout", response_model=ChatLogoutResponse)
def chat_logout(req: ChatLogoutRequest):
    cleared_sessions = clear_user_sessions(req.user_id)
    logger.info("Cleared chatbot conversations on logout count=%s", cleared_sessions)
    return {"cleared_sessions": cleared_sessions}
