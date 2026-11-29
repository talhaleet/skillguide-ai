import json
from functools import lru_cache
from pathlib import Path
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_ROOT = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=str(BACKEND_ROOT / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )

    APP_NAME: str = "SkillGuide AI"
    APP_VERSION: str = "0.1.0"
    ENVIRONMENT: str = "development"
    DEBUG: bool = True
    HOST: str = "0.0.0.0"
    PORT: int = 8000

    DATABASE_URL: str = "sqlite+aiosqlite:///./skillguide_dev.db"

    SECRET_KEY: str = "change-me-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    MAIL_USERNAME: str = ""
    MAIL_PASSWORD: str = ""
    MAIL_FROM: str = "noreply@skillguide.local"
    MAIL_PORT: int = 587
    MAIL_SERVER: str = ""
    MAIL_FROM_NAME: str = "SkillGuide AI"
    MAIL_STARTTLS: bool = True
    MAIL_SSL_TLS: bool = False
    USE_CREDENTIALS: bool = True
    VALIDATE_CERTS: bool = True

    EMAIL_VERIFICATION_EXPIRE_HOURS: int = 24
    PASSWORD_RESET_EXPIRE_MINUTES: int = 30

    FRONTEND_URL: str = "http://localhost:5173"
    BACKEND_CORS_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173"

    LOG_LEVEL: str = "INFO"

    # Optional AI provider configuration
    AI_PROVIDER: str = "groq"
    GROQ_API_KEY: str = ""
    GROQ_MODEL: str = "llama-3.3-70b-versatile"
    GEMINI_API_KEY: str = ""
    GEMINI_MODEL: str = "gemini-2.0-flash"
    OLLAMA_BASE_URL: str = "http://localhost:11434"
    OLLAMA_MODEL: str = "llama3.2"

    # Configurable skill estimation thresholds & weights
    SKILL_BEGINNER_MAX: float = 39.99
    SKILL_INTERMEDIATE_MAX: float = 74.99
    SKILL_MIN_SAMPLES: int = 5
    SKILL_HYSTERESIS: float = 3.0

    @property
    def cors_origins(self) -> list[str]:
        raw = (self.BACKEND_CORS_ORIGINS or "").strip()
        if not raw:
            return ["http://localhost:5173", "http://127.0.0.1:5173"]
        if raw.startswith("["):
            try:
                parsed = json.loads(raw)
                if isinstance(parsed, list):
                    return [str(i).strip() for i in parsed if str(i).strip()]
            except json.JSONDecodeError:
                pass
        origins = [item.strip() for item in raw.split(",") if item.strip()]
        for default_origin in ("http://localhost:5173", "http://127.0.0.1:5173"):
            if default_origin not in origins:
                origins.append(default_origin)
        return origins

    def get_sync_database_url(self) -> str:
        """Normalize Neon/PostgreSQL URLs for SQLAlchemy + psycopg (v3) compatibility."""
        url = self.DATABASE_URL.strip().strip('"').strip("'")

        if url.startswith("postgresql+asyncpg://"):
            url = url.replace("postgresql+asyncpg://", "postgresql+psycopg://", 1)
        elif url.startswith("postgresql://"):
            url = url.replace("postgresql://", "postgresql+psycopg://", 1)
        elif url.startswith("postgres://"):
            url = url.replace("postgres://", "postgresql+psycopg://", 1)

        if url.startswith("postgresql+psycopg://"):
            parts = urlsplit(url)
            query_items = dict(parse_qsl(parts.query, keep_blank_values=True))
            query_items.pop("channel_binding", None)
            if "neon.tech" in parts.netloc and "sslmode" not in query_items:
                query_items["sslmode"] = "require"
            clean_query = urlencode(query_items)
            url = urlunsplit((parts.scheme, parts.netloc, parts.path, clean_query, parts.fragment))

        return url


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
