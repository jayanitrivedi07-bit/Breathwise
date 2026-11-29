import datetime
from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.database import get_db
from app.config import settings

router = APIRouter(prefix="/api", tags=["Health & Status"])


@router.get("/health")
def get_health_status(response: Response, db: Session = Depends(get_db)):
    """
    Production health check verifying application, database connection, auth, and AI configuration.
    """
    db_status = "healthy"
    try:
        db.execute(text("SELECT 1"))
    except Exception as e:
        db_status = f"unhealthy: {str(e)}"
        response.status_code = 503

    db_dialect = "postgresql" if "postgres" in settings.DATABASE_URL else "sqlite"

    return {
        "status": "operational" if db_status == "healthy" else "degraded",
        "version": settings.VERSION,
        "environment": settings.ENVIRONMENT,
        "database": db_status,
        "database_dialect": db_dialect,
        "auth_provider": "supabase" if settings.supabase_configured else "unconfigured (guest-only)",
        "ai_provider": settings.GEMINI_MODEL if settings.gemini_configured else "unconfigured",
        "aqi_provider": "Open-Meteo Air Quality Live API",
        "timestamp": datetime.datetime.now(datetime.timezone.utc).isoformat(),
    }
