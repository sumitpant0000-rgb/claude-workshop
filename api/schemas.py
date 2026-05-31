"""Pydantic request/response schemas."""

from typing import Optional
from pydantic import BaseModel


class ModelCreate(BaseModel):
    title: str
    description: Optional[str] = None
    user_id: str
    tags: Optional[list[str]] = []
    published: bool = False


class ModelUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    tags: Optional[list[str]] = None
    published: Optional[bool] = None


class ProfileUpsert(BaseModel):
    username: Optional[str] = None
    avatar_url: Optional[str] = None
    bio: Optional[str] = None
