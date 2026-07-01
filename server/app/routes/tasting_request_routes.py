from fastapi import APIRouter, HTTPException

from app.models.TastingRequest import TastingRequest
from app.services.notification_service import NotificationService

router = APIRouter()


@router.post("/api/tasting-requests")
def create_tasting_request(payload: TastingRequest):
    try:
        NotificationService.notify_tasting_request(payload)
    except Exception as exc:
        raise HTTPException(status_code=500, detail="No se pudo enviar la solicitud de cata") from exc

    return {"ok": True}
