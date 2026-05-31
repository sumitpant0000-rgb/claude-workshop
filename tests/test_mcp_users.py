"""Unit tests for mcp.users."""

from unittest.mock import MagicMock, patch

import pytest


@pytest.fixture
def mock_client():
    with patch("mcp.users.get_client") as mock_get:
        client = MagicMock()
        mock_get.return_value = client
        yield client


def test_get_profile_found(mock_client):
    mock_client.table().select().eq().single().execute.return_value.data = {
        "id": "user-1", "username": "maker42"
    }
    from mcp.users import get_profile
    result = get_profile("user-1")
    assert result["username"] == "maker42"


def test_get_profile_not_found(mock_client):
    mock_client.table().select().eq().single().execute.return_value.data = None
    from mcp.users import get_profile
    result = get_profile("ghost")
    assert result is None


def test_upsert_profile(mock_client):
    mock_client.table().upsert().execute.return_value.data = [
        {"id": "user-1", "username": "maker42", "bio": "I print things"}
    ]
    from mcp.users import upsert_profile
    result = upsert_profile("user-1", {"username": "maker42", "bio": "I print things"})
    assert result["bio"] == "I print things"
