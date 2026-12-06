
from fastapi import FastAPI, Request
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import JSONResponse
from app.api.router import api_router
from app.config import EMPTY_PREVIEW
from app.database.connection import engine, test_connection
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

app = FastAPI(
    title="St. Hubert Medical Center API",
    description="Healthcare Intelligence and Analytics Backend",
    version="1.0.0",
    docs_url=None if EMPTY_PREVIEW else "/docs",
    redoc_url=None if EMPTY_PREVIEW else "/redoc",
    openapi_url=None if EMPTY_PREVIEW else "/openapi.json",
)

PREVIEW_ROUTES = {
    "/api/v1/overview", "/api/v1/overview/trends",
    "/api/v1/billing/summary", "/api/v1/billing/trends",
    "/api/v1/visits", "/api/v1/visits/filters", "/api/v1/visits/los-summary",
    "/api/v1/visits/patient-flow", "/api/v1/patients", "/api/v1/patients/directory",
    "/api/v1/inventory/summary", "/api/v1/inventory/movements",
    "/api/v1/workforce/summary", "/api/v1/workforce/departments",
}

PREVIEW_TABLES = (
    "algy", "appt", "bill", "diag", "dpmt", "eqpm", "insr", "invn", "material", "mdbl",
    "mdcn", "medt", "patn", "pmnt", "ptal", "roms", "sply", "stff", "tmmd", "trtm",
    "vist", "vndr", "vpmt", "patient_record_status",
)
PREVIEW_EMPTY_QUERY = text("SELECT NOT (" + " OR ".join(
    f"EXISTS (SELECT 1 FROM {table})" for table in PREVIEW_TABLES
) + ")")


def preview_database_is_empty():
    with engine.connect() as conn:
        return bool(conn.execute(PREVIEW_EMPTY_QUERY).scalar_one())


if EMPTY_PREVIEW:
    @app.middleware("http")
    async def protect_empty_preview(request: Request, call_next):
        path = request.url.path.rstrip("/")
        if request.method not in {"GET", "HEAD"}:
            return JSONResponse({"detail": "The public preview is read-only."}, status_code=405)
        if path in {"/health", "/api/v1/health"}:
            return await call_next(request)
        if path == "/api/v1/models/xgboost/status":
            return JSONResponse({"detail": "Research models are paused in the public preview."}, status_code=403)
        if path not in PREVIEW_ROUTES:
            return JSONResponse({"detail": "This route is unavailable in the public preview."}, status_code=404)
        try:
            if not await run_in_threadpool(preview_database_is_empty):
                return JSONResponse({"detail": "The empty-data preview is paused."}, status_code=503)
            response = await call_next(request)
        except SQLAlchemyError:
            return JSONResponse({"detail": "Dashboard data is unavailable."}, status_code=503)
        if response.status_code >= 500:
            return JSONResponse({"detail": "Dashboard data is unavailable."}, status_code=503)
        response.headers["Cache-Control"] = "no-store"
        return response

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api/v1")


@app.get("/")
def root():
    return {
        "success": True,
        "message": "St. Hubert Medical Center API is running."
    }


@app.get("/health")
@app.get("/api/v1/health", include_in_schema=False)
def health_check():
    try:
        database = test_connection()
        if EMPTY_PREVIEW:
            if not preview_database_is_empty():
                return JSONResponse(
                    {
                        "database_status": "preview_paused",
                        "publication_mode": "empty_preview",
                        "read_only": True,
                    },
                    status_code=503,
                )
            return {
                "database_status": "connected",
                "publication_mode": "empty_preview",
                "read_only": True,
            }

        return {
            "success": True,
            "api_status": "healthy",
            "database_status": "connected",
            "publication_mode": "full_api",
            "read_only": False,
            "database": database
        }

    except Exception:
        if EMPTY_PREVIEW:
            return JSONResponse(
                {
                    "database_status": "unavailable",
                    "publication_mode": "empty_preview",
                    "read_only": True,
                },
                status_code=503,
            )
        return {
            "success": False,
            "api_status": "running",
            "database_status": "disconnected"
        }
