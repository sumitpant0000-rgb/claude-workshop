"""Unit tests for mcp.models — uses a mocked Supabase client."""

from unittest.mock import MagicMock, patch

import pytest


@pytest.fixture
def mock_client():
    with patch("mcp.models.get_client") as mock_get:
        client = MagicMock()
        mock_get.return_value = client
        yield client


def test_list_models_returns_data(mock_client):
    mock_client.table().select().eq().order().range().execute.return_value.data = [
        {"id": "1", "title": "Benchy"}
    ]
    from mcp.models import list_models
    result = list_models()
    assert len(result) == 1
    assert result[0]["title"] == "Benchy"


def test_get_model_returns_none_when_missing(mock_client):
    mock_client.table().select().eq().single().execute.return_value.data = None
    from mcp.models import get_model
    result = get_model("nonexistent-id")
    assert result is None


def test_create_model_returns_created_record(mock_client):
    mock_client.table().insert().execute.return_value.data = [
        {"id": "abc", "title": "Vase", "published": False}
    ]
    from mcp.models import create_model
    result = create_model({"title": "Vase", "user_id": "user-1"})
    assert result["id"] == "abc"


def test_delete_model_calls_delete(mock_client):
    from mcp.models import delete_model
    delete_model("abc")
    mock_client.table().delete().eq().execute.assert_called_once()
