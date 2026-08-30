'''import logging

from fastapi import FastAPI
from app.api.routes import router

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s %(message)s",
)

app = FastAPI(title="Salon AI Service")

app.include_router(router)'''



import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware   # ✅ add this
from app.api.routes import router

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s %(message)s",
)

app = FastAPI(title="Salon AI Service")

# ✅ Enable CORS for your React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # frontend URL
    allow_credentials=True,
    allow_methods=["*"],   # allow GET, POST, PUT, DELETE, OPTIONS
    allow_headers=["*"],   # allow all headers
)

app.include_router(router)
