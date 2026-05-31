"""Model routes — list, get, create, update, delete."""

from fastapi import APIRouter, HTTPException

import mcp.models as model_svc
from api.schemas import ModelCreate, ModelUpdate

router = APIRouter()


@router.get("/")
def list_models(limit: int = 20, offset: int = 0):
    return model_svc.list_models(limit=limit, offset=offset)


@router.get("/{model_id}")
def get_model(model_id: str):
    model = model_svc.get_model(model_id)
    if not model:
        raise HTTPException(status_code=404, detail="Model not found")
    return model


@router.post("/", status_code=201)
def create_model(body: ModelCreate):
    return model_svc.create_model(body.model_dump())


@router.patch("/{model_id}")
def update_model(model_id: str, body: ModelUpdate):
    return model_svc.update_model(model_id, body.model_dump(exclude_none=True))


@router.delete("/{model_id}", status_code=204)
def delete_model(model_id: str):
    model_svc.delete_model(model_id)
