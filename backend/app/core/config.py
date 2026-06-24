"""Application configuration loaded from environment variables.

No credentials are hardcoded. All sensitive values are provided via the
environment (see ``.env.example``).
"""

from functools import lru_cache
from typing import List

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Strongly-typed application settings sourced from the environment."""

    # --- Project metadata ------------------------------------------------
    PROJECT_NAME: str = "Invenza"
    API_V1_PREFIX: str = "/api"
    ENVIRONMENT: str = "development"
    DEBUG: bool = True

    # --- Database --------------------------------------------------------
    # Full SQLAlchemy URL, e.g.
    # postgresql+psycopg2://user:password@host:5432/dbname
    DATABASE_URL: str = (
        "postgresql+psycopg2://postgres:postgres@localhost:5432/inventory_db"
    )

    # --- CORS ------------------------------------------------------------
    # Comma-separated string of allowed frontend origins, e.g.
    # "http://localhost:5173,https://my-app.vercel.app" — or "*" for all.
    # Kept as a plain str (not List[str]) so pydantic-settings does NOT try to
    # JSON-decode the env value; use the ``cors_origins`` property to get a list.
    BACKEND_CORS_ORIGINS: str = "http://localhost:5173,http://localhost:3000"

    # --- Business rules --------------------------------------------------
    LOW_STOCK_THRESHOLD: int = 10

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )

    @property
    def cors_origins(self) -> List[str]:
        """Return the CORS origins as a list (split on commas)."""
        raw = self.BACKEND_CORS_ORIGINS.strip()
        if raw == "*":
            return ["*"]
        return [origin.strip() for origin in raw.split(",") if origin.strip()]

    @field_validator("DATABASE_URL", mode="before")
    @classmethod
    def _normalize_database_url(cls, value):
        """Normalize provider URLs (e.g. Render/Heroku) to the psycopg2 driver.

        Managed providers often emit ``postgres://...`` which SQLAlchemy 2.0
        does not accept. Rewrite to ``postgresql+psycopg2://...``.
        """
        if isinstance(value, str):
            if value.startswith("postgres://"):
                return value.replace("postgres://", "postgresql+psycopg2://", 1)
            if value.startswith("postgresql://"):
                return value.replace("postgresql://", "postgresql+psycopg2://", 1)
        return value


@lru_cache
def get_settings() -> Settings:
    """Return a cached singleton of the application settings."""
    return Settings()


settings = get_settings()
