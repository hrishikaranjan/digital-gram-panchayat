import os, uuid
from fastapi import HTTPException, UploadFile
from ..core.config import settings

MAGIC = {".pdf": b"%PDF", ".jpg": b"\xff\xd8\xff", ".jpeg": b"\xff\xd8\xff", ".png": b"\x89PNG"}

async def save_upload(f, images_only=False):
    if not f or not f.filename:
        return None
    ext = os.path.splitext(f.filename)[1].lower()
    if ext not in MAGIC or (images_only and ext == ".pdf"):
        raise HTTPException(400, "Only " + ("JPG or PNG" if images_only else "PDF, JPG or PNG") + " files are allowed")
    data = await f.read(settings.MAX_UPLOAD_BYTES + 1)
    if len(data) > settings.MAX_UPLOAD_BYTES:
        raise HTTPException(400, f"File is larger than {settings.MAX_UPLOAD_BYTES // 1048576} MB")
    if not data.startswith(MAGIC[ext]):
        raise HTTPException(400, "File content does not match its type")
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    name = uuid.uuid4().hex + ext
    with open(os.path.join(settings.UPLOAD_DIR, name), "wb") as out:
        out.write(data)
    return name
