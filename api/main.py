"""FastAPI application entry point."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .routers import models, search, upload, users

app = FastAPI(
    title="Claude Workshop — 3D Printing API",
    description="Backend API for the 3D printing community POC.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Tighten this before going to production
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(models.router, prefix="/models", tags=["models"])
app.include_router(users.router, prefix="/users", tags=["users"])
app.include_router(search.router, prefix="/search", tags=["search"])
app.include_router(upload.router, prefix="/upload", tags=["upload"])


@app.get("/health")
def health() -> dict:
    """Health check endpoint."""
    return {"status": "ok"}
