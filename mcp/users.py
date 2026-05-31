"""User profile operations."""

from typing import Optional

from .client import get_client

TABLE = "profiles"


def get_profile(user_id: str) -> Optional[dict]:
    """Fetch a user profile by user ID.

    Args:
        user_id: UUID from Supabase Auth.

    Returns:
        Profile dict or None if not found.
    """
    client = get_client()
    response = client.table(TABLE).select("*").eq("id", user_id).single().execute()
    return response.data


def upsert_profile(user_id: str, payload: dict) -> dict:
    """Create or update a user profile.

    Args:
        user_id: UUID from Supabase Auth.
        payload: Profile fields (username, avatar_url, bio, etc.).

    Returns:
        The upserted profile dict.
    """
    client = get_client()
    payload["id"] = user_id
    response = client.table(TABLE).upsert(payload).execute()
    return response.data[0]
