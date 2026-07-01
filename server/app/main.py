from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi_pagination import add_pagination

from app.db import check_database_connection
from app.migrations import run_migrations
from app.routes.user_routes import router as user_router
from app.routes.collection_routes import router as collection_router
from app.routes.cms_page_routes import router as cms_page_router
from app.routes.admin_analytics_routes import router as admin_analytics_router
from app.routes.audit_log_routes import router as audit_log_router
from app.routes.redirect_routes import router as redirect_router
from app.routes.upload_routes import router as upload_router
from app.routes.media_routes import router as media_router
from app.routes.public_collection_routes import router as public_collection_router
from app.routes.site_settings_routes import router as site_settings_router
from app.routes.tasting_request_routes import router as tasting_request_router
from app.utils.file_utils import UPLOADS_ROOT

# ............................
run_migrations()

app = FastAPI(title="Wine Catalog CMS API")

# ............................
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ............................
UPLOADS_PATH = UPLOADS_ROOT
UPLOADS_PATH.mkdir(exist_ok=True)
app.mount("/uploads", StaticFiles(directory=UPLOADS_PATH), name="uploads")

# ............................
app.include_router(user_router)
app.include_router(collection_router)
app.include_router(cms_page_router)
app.include_router(admin_analytics_router)
app.include_router(audit_log_router)
app.include_router(redirect_router)
app.include_router(upload_router)
app.include_router(media_router)
app.include_router(public_collection_router)
app.include_router(site_settings_router)
app.include_router(tasting_request_router)

add_pagination(app)


# ............................
@app.get("/api/health")
def health():
    check_database_connection()
    return {"status": "ok"}
