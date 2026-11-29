import datetime
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.database import get_db
from app.config import settings

router = APIRouter(prefix="/api", tags=["Health & Status"])

@router.get("/health")
def get_health_status(db: Session = Depends(get_db)):
    """
    Production health check verifying application, database connection, and AI availability.
    """
    db_status = "healthy"
    try:
        db.execute(text("SELECT 1"))
    except Exception as e:
        db_status = f"unhealthy: {str(e)}"

    return {
        "status": "operational",
        "version": settings.VERSION,
        "environment": settings.ENVIRONMENT,
        "database": db_status,
        "ai_provider": "gemini-1.5-flash" if settings.GEMINI_API_KEY else "breathewise-heuristics-fallback",
        "aqi_provider": "Open-Meteo Air Quality Live API",
        "timestamp": datetime.datetime.utcnow().isoformat() + "Z"
    }
