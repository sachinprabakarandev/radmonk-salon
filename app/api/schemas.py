from pydantic import BaseModel

class ChatRequest(BaseModel):
    query: str
    user_id: str

class ChatResponse(BaseModel):
    response: str

class ChatSessionStartRequest(BaseModel):
    user_id: str

class ChatSessionStartResponse(BaseModel):
    started: bool

class ChatLogoutRequest(BaseModel):
    user_id: str

class ChatLogoutResponse(BaseModel):
    cleared_sessions: int
