"""User profile routes."""

from fastapi import APIRouter, HTTPException

import mcp.users as user_svc
from api.schemas import ProfileUpsert

router = APIRouter()


@router.get("/{user_id}")
def get_profile(user_id: str):
    profile = user_svc.get_profile(user_id)
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    return profile


@router.put("/{user_id}")
def upsert_profile(user_id: str, body: ProfileUpsert):
    return user_svc.upsert_profile(user_id, body.model_dump(exclude_none=True))
