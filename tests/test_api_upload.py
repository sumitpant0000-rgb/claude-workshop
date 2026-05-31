"""Integration tests for the /upload route."""

from io import BytesIO
from unittest.mock import patch

from fastapi.testclient import TestClient

from api.main import app

client = TestClient(app)


@patch("api.routers.upload.storage_svc.upload_model_file", return_value="https://cdn.example.com/model.stl")
@patch("api.routers.upload.model_svc.create_model", return_value={"id": "new-id", "title": "Test Cube"})
def test_upload_stl_success(mock_create, mock_upload):
    response = client.post(
        "/upload/",
        data={"title": "Test Cube", "user_id": "user-1", "published": "false"},
        files={"file": ("cube.stl", BytesIO(b"solid cube endsolid"), "application/octet-stream")},
    )
    assert response.status_code == 201
    assert response.json()["id"] == "new-id"


def test_upload_rejects_bad_extension():
    response = client.post(
        "/upload/",
        data={"title": "Bad File", "user_id": "user-1"},
        files={"file": ("virus.exe", BytesIO(b"MZ"), "application/octet-stream")},
    )
    assert response.status_code == 400
    assert "not allowed" in response.json()["detail"]


def test_upload_rejects_missing_title():
    response = client.post(
        "/upload/",
        data={"user_id": "user-1"},
        files={"file": ("cube.stl", BytesIO(b"solid"), "application/octet-stream")},
    )
    assert response.status_code == 422
