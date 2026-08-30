from copy import deepcopy
from threading import Lock
from uuid import uuid4

from app.agents.state import create_state

_sessions = {}
_user_sessions = {}
_lock = Lock()


def start_user_session(user_id):
    session_id = str(uuid4())
    with _lock:
        previous_session_id = _user_sessions.get(user_id)
        if previous_session_id:
            _sessions.pop(previous_session_id, None)
        _user_sessions[user_id] = session_id
    return session_id


def _get_or_create_session_id(user_id):
    with _lock:
        session_id = _user_sessions.get(user_id)
        if session_id is None:
            session_id = str(uuid4())
            _user_sessions[user_id] = session_id
        return session_id


def load_state(user_id, query):
    session_id = _get_or_create_session_id(user_id)
    with _lock:
        state = deepcopy(_sessions.get(session_id, create_state(query, user_id)))
    state["query"] = query
    state["user_id"] = user_id
    return state


def save_state(user_id, state):
    session_id = _get_or_create_session_id(user_id)
    with _lock:
        _sessions[session_id] = deepcopy(state)


def clear_user_sessions(user_id):
    with _lock:
        session_id = _user_sessions.pop(user_id, None)
        if session_id is None:
            return 0
        _sessions.pop(session_id, None)
        return 1
