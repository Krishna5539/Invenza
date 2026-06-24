"""FastAPI application entry point.

Configures the app, CORS middleware, exception handlers, Swagger UI metadata
and registers all API routers.
"""

import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app import __version__
from app.core.config import settings
from app.core.exceptions import register_exception_handlers
from app.database.session import Base, engine
from app.routes import api_router

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("invenza")

OPENAPI_DESCRIPTION = """
A production-ready **Invenza** inventory & order management API.

### Features
* **Products** — CRUD with unique SKU enforcement and non-negative stock.
* **Customers** — CRUD with unique email enforcement.
* **Orders** — automatic stock validation, stock reduction and total calculation.
* **Dashboard** — aggregate metrics and low-stock reporting.
"""

app = FastAPI(
    title=settings.PROJECT_NAME,
    description=OPENAPI_DESCRIPTION,
    version=__version__,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
    contact={"name": "Invenza Engineering"},
    license_info={"name": "MIT"},
)

# --- CORS middleware ----------------------------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Exception handlers -------------------------------------------------
register_exception_handlers(app)

# --- Routers ------------------------------------------------------------
app.include_router(api_router, prefix=settings.API_V1_PREFIX)


@app.on_event("startup")
def on_startup() -> None:
    """Create tables on startup as a safety net.

    In production, schema is managed by Alembic migrations; this guarantees
    the app works even before migrations are applied (e.g. first boot).
    Failures here are non-fatal (e.g. during tests with an overridden DB).
    """
    try:
        Base.metadata.create_all(bind=engine)
    except Exception as exc:  # pragma: no cover - defensive startup guard
        logger.warning("Skipping create_all on startup: %s", exc)
    logger.info("Application startup complete (env=%s).", settings.ENVIRONMENT)


@app.get("/", tags=["Health"], summary="Service banner")
def root():
    return {
        "service": settings.PROJECT_NAME,
        "version": __version__,
        "docs": "/docs",
        "health": "/health",
    }


@app.get("/health", tags=["Health"], summary="Health check")
def health():
    return {"status": "ok"}
