"""Full-text search helpers using Supabase Postgres full-text search."""

from .client import get_client

TABLE = "models"


def search_models(query: str, limit: int = 20) -> list[dict]:
    """Search published models by title and description using full-text search.

    Args:
        query: Search terms entered by the user.
        limit: Maximum number of results to return.

    Returns:
        List of matching model dicts ordered by relevance.
    """
    client = get_client()
    response = (
        client.table(TABLE)
        .select("*")
        .eq("published", True)
        .text_search("fts", query, config="english")
        .limit(limit)
        .execute()
    )
    return response.data


def search_by_tag(tag: str, limit: int = 20) -> list[dict]:
    """Fetch models matching a specific tag.

    Args:
        tag: Tag string to filter by (exact match inside the tags array column).
        limit: Maximum number of results.

    Returns:
        List of matching model dicts.
    """
    client = get_client()
    response = (
        client.table(TABLE)
        .select("*")
        .eq("published", True)
        .contains("tags", [tag])
        .limit(limit)
        .execute()
    )
    return response.data
