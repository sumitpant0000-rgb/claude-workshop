"""Integration tests for FastAPI routes using TestClient."""

from unittest.mock import patch

import pytest
from fastapi.testclient import TestClient

from api.main import app

client = TestClient(app)


@patch("mcp.models.get_client")
def test_health(mock_get):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


@patch("api.routers.models.model_svc.list_models", return_value=[{"id": "1", "title": "Benchy"}])
def test_list_models(mock_list):
    response = client.get("/models/")
    assert response.status_code == 200
    assert response.json()[0]["title"] == "Benchy"


@patch("api.routers.models.model_svc.get_model", return_value=None)
def test_get_model_404(mock_get):
    response = client.get("/models/nonexistent")
    assert response.status_code == 404


@patch("api.routers.search.search_svc.search_models", return_value=[])
def test_search_empty(mock_search):
    response = client.get("/search/?q=rocket")
    assert response.status_code == 200
    assert response.json() == []
