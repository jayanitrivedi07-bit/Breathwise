import logging
from urllib.parse import quote, unquote
from fastapi import HTTPException
from sqlalchemy import create_engine, text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import declarative_base, sessionmaker
from app.config import settings

logger = logging.getLogger("breathewise.db")


def _normalize_database_url(raw_url: str) -> str:
    url = raw_url.strip()
    if url.startswith("postgres://"):
        url = url.replace("postgres://", "postgresql://", 1)
    if "://" not in url or url.startswith("sqlite"):
        return url

    scheme, rest = url.split("://", 1)
    if "/" in rest:
        authority, path = rest.split("/", 1)
        path_suffix = f"/{path}"
    else:
        authority, path_suffix = rest, ""

    if "@" in authority:
        userinfo, hostport = authority.rsplit("@", 1)
        if ":" in userinfo:
            user, password = userinfo.split(":", 1)
            encoded_pw = quote(unquote(password), safe="")
            authority = f"{user}:{encoded_pw}@{hostport}"

    return f"{scheme}://{authority}{path_suffix}"


database_url = _normalize_database_url(settings.DATABASE_URL)

connect_args = {}
engine_kwargs = {"pool_pre_ping": True}

if database_url.startswith("sqlite"):
    connect_args = {"check_same_thread": False}
else:
    # PostgreSQL / Supabase Session Pooler settings
    engine_kwargs["pool_recycle"] = 300
    engine_kwargs["pool_size"] = 5
    engine_kwargs["max_overflow"] = 5

engine = create_engine(
    database_url,
    connect_args=connect_args,
    **engine_kwargs,
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    except HTTPException:
        raise
    except SQLAlchemyError as exc:
        db.rollback()
        logger.error(f"Database operation failed: {exc}")
        raise HTTPException(
            status_code=503,
            detail="Database service is temporarily unavailable.",
        )
    finally:
        db.close()


def init_db():
    """
    Safely creates missing tables without ever dropping existing tables or data.
    Never silently falls back to SQLite if PostgreSQL fails.
    """
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        Base.metadata.create_all(bind=engine)
    except SQLAlchemyError as exc:
        logger.error(f"Database connection/schema initialization failed: {exc}")
        raise
