"""Search routes."""

from fastapi import APIRouter

import mcp.search as search_svc

router = APIRouter()


@router.get("/")
def search(q: str, limit: int = 20):
    return search_svc.search_models(q, limit=limit)


@router.get("/tag/{tag}")
def search_by_tag(tag: str, limit: int = 20):
    return search_svc.search_by_tag(tag, limit=limit)
