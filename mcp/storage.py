"""File upload and download helpers for 3D model files and preview images."""

import os
from pathlib import Path

from .client import get_client

BUCKET = os.environ.get("STORAGE_BUCKET_MODELS", "printables-models")
ALLOWED_EXTENSIONS = {".stl", ".3mf", ".obj"}


def upload_model_file(file_bytes: bytes, filename: str, user_id: str) -> str:
    """Upload a 3D model file to Supabase Storage.

    Args:
        file_bytes: Raw file content.
        filename: Original filename including extension.
        user_id: Uploader's user ID (used as path prefix).

    Returns:
        Public URL of the uploaded file.

    Raises:
        ValueError: If the file extension is not allowed.
    """
    ext = Path(filename).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise ValueError(f"File type '{ext}' not allowed. Use {ALLOWED_EXTENSIONS}.")

    client = get_client()
    path = f"{user_id}/{filename}"
    client.storage.from_(BUCKET).upload(path, file_bytes, {"content-type": "application/octet-stream"})
    return client.storage.from_(BUCKET).get_public_url(path)


def upload_preview_image(image_bytes: bytes, model_id: str) -> str:
    """Upload a preview PNG thumbnail for a model.

    Args:
        image_bytes: PNG image bytes.
        model_id: UUID of the model (used as filename).

    Returns:
        Public URL of the preview image.
    """
    client = get_client()
    path = f"previews/{model_id}.png"
    client.storage.from_(BUCKET).upload(path, image_bytes, {"content-type": "image/png"})
    return client.storage.from_(BUCKET).get_public_url(path)


def get_public_url(path: str) -> str:
    """Get the public URL for a stored file path.

    Args:
        path: Storage path relative to the bucket root.

    Returns:
        Public URL string.
    """
    client = get_client()
    return client.storage.from_(BUCKET).get_public_url(path)
