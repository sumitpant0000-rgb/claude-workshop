"""Unit tests for mcp.storage."""

from unittest.mock import MagicMock, patch

import pytest


@pytest.fixture
def mock_client():
    with patch("mcp.storage.get_client") as mock_get:
        client = MagicMock()
        mock_get.return_value = client
        yield client


def test_upload_model_file_allowed_extension(mock_client):
    mock_client.storage.from_().get_public_url.return_value = "https://cdn.example.com/file.stl"
    from mcp.storage import upload_model_file
    url = upload_model_file(b"binary", "model.stl", "user-1")
    assert url.endswith(".stl")


def test_upload_model_file_rejects_bad_extension(mock_client):
    from mcp.storage import upload_model_file
    with pytest.raises(ValueError, match="not allowed"):
        upload_model_file(b"binary", "virus.exe", "user-1")


def test_upload_preview_image(mock_client):
    mock_client.storage.from_().get_public_url.return_value = "https://cdn.example.com/previews/abc.png"
    from mcp.storage import upload_preview_image
    url = upload_preview_image(b"pngbytes", "abc")
    assert "previews" in url
