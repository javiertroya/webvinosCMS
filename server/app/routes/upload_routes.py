import mimetypes
from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from sqlalchemy import text

from app.db import engine
from app.services.audit_log_service import AuditLogService
from app.utils.auth_utils import require_admin
from app.utils.file_utils import UPLOADS_ROOT, delete_resource_file

# ............................................................................
router = APIRouter()

UPLOAD_TARGETS = {
    "cms": "Cms",
    "media": "Media",
    "noticias": "Noticias",
    "vinos": "Vinos",
    "logo": "Brand",
    "favicon": "Brand",
}
ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".svg", ".mp4", ".webm"}
ALLOWED_CONTENT_TYPES = {
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/svg+xml",
    "video/mp4",
    "video/webm",
}

EXTENSION_MIME = {
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
    ".svg": "image/svg+xml",
    ".mp4": "video/mp4",
    ".webm": "video/webm",
}


def _mime_to_type(mime_type: str) -> str:
    if mime_type.startswith("image/"):
        return "image"
    if mime_type.startswith("video/"):
        return "video"
    return "other"


def _insert_media(conn, *, filename: str, original_name: str, url: str, mime_type: str, file_size: int, category_id: int | None = None):
    conn.execute(
        text("""
            INSERT INTO media (filename, original_name, url, mime_type, file_size, category_id)
            VALUES (:filename, :original_name, :url, :mime_type, :file_size, :category_id)
            ON CONFLICT DO NOTHING
        """),
        {
            "filename": filename,
            "original_name": original_name,
            "url": url,
            "mime_type": mime_type,
            "file_size": file_size,
            "category_id": category_id,
        },
    )


# ............................................................................
@router.post("/api/uploads/{target}")
async def upload_image(
    target: str,
    file: UploadFile = File(...),
    category_id: int | None = Form(default=None),
    current_user: dict = Depends(require_admin),
):
    suffix = Path(file.filename or "").suffix.lower()
    if suffix not in ALLOWED_EXTENSIONS or file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Formato de archivo no permitido",
        )

    resolved_category_id = None
    if category_id is not None:
        with engine.connect() as conn:
            cat = conn.execute(
                text("SELECT slug FROM media_categories WHERE id = :id"),
                {"id": category_id},
            ).mappings().first()
        if cat:
            folder = cat["slug"]
            resolved_category_id = category_id
        else:
            folder = UPLOAD_TARGETS.get(target) or "Media"
    else:
        folder = UPLOAD_TARGETS.get(target) or "Media"

    upload_dir = UPLOADS_ROOT / folder
    upload_dir.mkdir(parents=True, exist_ok=True)

    filename = f"{uuid4().hex}{suffix}"
    file_path = upload_dir / filename

    content = await file.read()
    file_path.write_bytes(content)

    url = f"/uploads/{folder}/{filename}"

    with engine.begin() as conn:
        _insert_media(
            conn,
            filename=filename,
            original_name=file.filename or filename,
            url=url,
            mime_type=file.content_type,
            file_size=len(content),
            category_id=resolved_category_id,
        )

    AuditLogService.log(
        user=current_user,
        action="create",
        resource_type="media",
        resource_id=None,
        resource_label=file.filename or filename,
    )
    return {
        "url": url,
        "filename": filename,
    }


# ............................................................................
@router.get("/api/admin/media")
async def list_media(
    _current_user: dict = Depends(require_admin),
):
    with engine.connect() as conn:
        result = conn.execute(
            text("""
                SELECT
                    m.id, m.filename, m.original_name, m.url, m.mime_type, m.file_size,
                    m.category_id, m.created_at,
                    (
                        SELECT COUNT(*) FROM pages p
                        WHERE p.seo_og_image = m.url
                           OR p.header_slides::text LIKE '%' || m.url || '%'
                    ) + (
                        SELECT COUNT(*) FROM page_components pc
                        WHERE pc.config::text LIKE '%' || m.url || '%'
                    ) AS ref_count
                FROM media m
                ORDER BY m.created_at DESC
            """)
        )
        rows = result.mappings().all()

    return [
        {
            "id": row["id"],
            "filename": row["filename"],
            "original_name": row["original_name"],
            "url": row["url"],
            "mime_type": row["mime_type"],
            "file_size": row["file_size"],
            "category_id": row["category_id"],
            "ref_count": int(row["ref_count"] or 0),
            "type": _mime_to_type(row["mime_type"] or ""),
        }
        for row in rows
    ]


# ............................................................................
@router.delete("/api/admin/media/{media_id}")
async def delete_media(
    media_id: int,
    current_user: dict = Depends(require_admin),
):
    with engine.connect() as conn:
        result = conn.execute(
            text("SELECT url, original_name FROM media WHERE id = :id"),
            {"id": media_id},
        )
        row = result.mappings().first()

    if not row:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Archivo no encontrado",
        )

    delete_resource_file(row["url"])

    with engine.begin() as conn:
        conn.execute(
            text("DELETE FROM media WHERE id = :id"),
            {"id": media_id},
        )

    AuditLogService.log(
        user=current_user,
        action="delete",
        resource_type="media",
        resource_id=media_id,
        resource_label=row["original_name"] or row["url"],
    )
    return {"ok": True}


# ............................................................................
@router.post("/api/admin/media/sync")
async def sync_media(
    _current_user: dict = Depends(require_admin),
):
    """Scan uploads/ and create media records for files not yet registered."""
    uploads_path = UPLOADS_ROOT
    if not uploads_path.exists():
        return {"synced": 0}

    with engine.connect() as conn:
        existing = conn.execute(text("SELECT url FROM media")).scalars().all()
    known_urls = set(existing)

    to_insert = []
    for file_path in sorted(uploads_path.rglob("*")):
        if not file_path.is_file():
            continue

        suffix = file_path.suffix.lower()
        mime = EXTENSION_MIME.get(suffix)
        if not mime:
            continue

        relative = file_path.relative_to(uploads_path)
        url = f"/uploads/{relative.as_posix()}"
        if url in known_urls:
            continue

        file_size = file_path.stat().st_size
        to_insert.append({
            "filename": file_path.name,
            "original_name": file_path.name,
            "url": url,
            "mime_type": mime,
            "file_size": file_size,
        })

    if to_insert:
        with engine.begin() as conn:
            for record in to_insert:
                _insert_media(conn, **record)

    return {"synced": len(to_insert)}
