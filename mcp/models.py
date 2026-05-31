"""CRUD operations for 3D printable models."""

from typing import Optional

from .client import get_client

TABLE = "models"


def list_models(limit: int = 20, offset: int = 0) -> list[dict]:
    """Fetch a paginated list of published models.

    Args:
        limit: Number of models to return.
        offset: Number of models to skip.

    Returns:
        List of model dicts ordered by created_at descending.
    """
    client = get_client()
    response = (
        client.table(TABLE)
        .select("*")
        .eq("published", True)
        .order("created_at", desc=True)
        .range(offset, offset + limit - 1)
        .execute()
    )
    return response.data


def get_model(model_id: str) -> Optional[dict]:
    """Fetch a single model by ID.

    Args:
        model_id: UUID of the model.

    Returns:
        Model dict or None if not found.
    """
    client = get_client()
    response = client.table(TABLE).select("*").eq("id", model_id).single().execute()
    return response.data


def create_model(payload: dict) -> dict:
    """Insert a new model record.

    Args:
        payload: Dict containing model fields (title, description, user_id, tags, etc.).

    Returns:
        The created model dict with server-assigned id and created_at.
    """
    client = get_client()
    response = client.table(TABLE).insert(payload).execute()
    return response.data[0]


def update_model(model_id: str, payload: dict) -> dict:
    """Update an existing model.

    Args:
        model_id: UUID of the model to update.
        payload: Fields to update.

    Returns:
        The updated model dict.
    """
    client = get_client()
    response = client.table(TABLE).update(payload).eq("id", model_id).execute()
    return response.data[0]


def delete_model(model_id: str) -> None:
    """Delete a model record.

    Args:
        model_id: UUID of the model to delete.
    """
    client = get_client()
    client.table(TABLE).delete().eq("id", model_id).execute()
