"""Application configuration loaded from environment variables.

No credentials are hardcoded. All sensitive values are provided via the
environment (see ``.env.example``).
"""

from functools import lru_cache
from typing import Annotated, List

from pydantic import field_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict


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
    # Comma-separated list of allowed origins for the frontend.
    # NoDecode prevents pydantic-settings from JSON-parsing the env value so
    # the validator below can split a plain comma-separated string.
    BACKEND_CORS_ORIGINS: Annotated[List[str], NoDecode] = [
        "http://localhost:5173",
        "http://localhost:3000",
    ]

    # --- Business rules --------------------------------------------------
    LOW_STOCK_THRESHOLD: int = 10

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )

    @field_validator("BACKEND_CORS_ORIGINS", mode="before")
    @classmethod
    def _assemble_cors_origins(cls, value):
        """Allow CORS origins to be supplied as a comma-separated string."""
        if isinstance(value, str) and not value.startswith("["):
            return [origin.strip() for origin in value.split(",") if origin.strip()]
        return value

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
