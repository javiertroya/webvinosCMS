from fastapi import APIRouter, HTTPException
from sqlalchemy import text

from app.db import engine

router = APIRouter()


def _item_by_id(slug: str, item_id: int) -> dict | None:
    with engine.connect() as connection:
        result = connection.execute(
            text("""
                SELECT ci.global_id, ci.id AS local_id, ci.data
                FROM collection_items ci
                JOIN collections c ON c.id = ci.collection_id
                WHERE c.slug = :slug AND ci.global_id = :id
            """),
            {"slug": slug, "id": item_id},
        )
        row = result.mappings().first()
        if not row:
            return None
        item = dict(row["data"])
        item["id"] = row["global_id"]
        item["local_id"] = row["local_id"]
        return item


@router.get("/api/vinos/{item_id}")
def get_vino(item_id: int):
    item = _item_by_id("vinos", item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Vino no encontrado")
    return item


@router.get("/api/noticias/{item_id}")
def get_noticia(item_id: int):
    item = _item_by_id("noticias", item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Noticia no encontrada")
    return item
