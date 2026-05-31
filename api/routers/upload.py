"""Upload route — accepts a 3D model file, stores it, creates the DB record."""

import json

from fastapi import APIRouter, File, Form, HTTPException, UploadFile

import mcp.models as model_svc
import mcp.storage as storage_svc

router = APIRouter()

ALLOWED_EXTENSIONS = {".stl", ".3mf", ".obj"}
MAX_BYTES = 50 * 1024 * 1024  # 50 MB


@router.post("/", status_code=201)
async def upload_model(
    file: UploadFile = File(...),
    title: str = Form(...),
    user_id: str = Form(...),
    description: str = Form(""),
    tags: str = Form("[]"),
    published: str = Form("false"),
):
    """Accept a 3D model file upload, store it, and create a model record.

    Args:
        file: The 3D model file (.stl, .3mf, or .obj).
        title: Display title for the model.
        user_id: ID of the uploading user.
        description: Optional description text.
        tags: JSON-encoded list of tag strings.
        published: 'true' or 'false' string.

    Returns:
        The created model record dict.

    Raises:
        HTTPException 400: Bad file type or file too large.
        HTTPException 500: Storage or DB error.
    """
    suffix = "." + (file.filename or "").rsplit(".", 1)[-1].lower()
    if suffix not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail=f"File type '{suffix}' not allowed. Use .stl, .3mf, or .obj.")

    contents = await file.read()
    if len(contents) > MAX_BYTES:
        raise HTTPException(status_code=400, detail="File exceeds 50 MB limit.")

    try:
        file_url = storage_svc.upload_model_file(contents, file.filename, user_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Storage error: {e}")

    try:
        tag_list = json.loads(tags)
    except json.JSONDecodeError:
        tag_list = []

    try:
        record = model_svc.create_model({
            "title":       title,
            "description": description,
            "user_id":     user_id,
            "tags":        tag_list,
            "files":       [file_url],
            "published":   published.lower() == "true",
        })
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {e}")

    return record
