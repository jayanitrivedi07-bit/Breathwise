import time
from collections import defaultdict, deque
from fastapi import APIRouter, HTTPException, Request
from app.config import settings
from app.schemas import AIChatRequest, AIChatResponse
from app.services.aqi_service import fetch_real_aqi, geocode_city
from app.services.gemini_service import ask_gemini_companion

router = APIRouter(prefix="/api/ai", tags=["AI Atmospheric Companion"])

# Simple sliding-window rate limiter per client IP / caller
_rate_buckets: dict[str, deque[float]] = defaultdict(deque)


def _enforce_rate_limit(client_key: str) -> None:
    now = time.time()
    window = _rate_buckets[client_key]
    while window and (now - window[0]) > 60.0:
        window.popleft()
    if len(window) >= settings.AI_RATE_LIMIT_PER_MINUTE:
        raise HTTPException(
            status_code=429,
            detail="Too many AI requests. Please wait a minute before asking again.",
        )
    window.append(now)


@router.post("/chat", response_model=AIChatResponse)
async def chat_with_aero(payload: AIChatRequest, request: Request):
    """
    Submits user atmospheric query to Gemini AI with live Open-Meteo AQI context.
    Returns honest HTTP errors if Gemini is unconfigured, timed out, or unavailable.
    """
    client_ip = request.client.host if request.client else "unknown"
    _enforce_rate_limit(client_ip)

    city = (payload.city or "Seattle, WA").strip()
    aqi_context = None

    if payload.current_aqi is not None and payload.aqi_category:
        aqi_context = {
            "aqi": payload.current_aqi,
            "category": payload.aqi_category,
            "pollutants": [],
            "recommendation": "",
        }
    else:
        try:
            coords = await geocode_city(city)
            if coords:
                aqi_data = await fetch_real_aqi(coords["lat"], coords["lon"], coords["name"])
                aqi_context = {
                    "aqi": aqi_data["aqi"],
                    "category": aqi_data["category"],
                    "pollutants": aqi_data.get("pollutants", []),
                    "source": aqi_data.get("source"),
                    "timestamp": aqi_data.get("timestamp"),
                    "recommendation": aqi_data.get("recommendation", ""),
                }
        except HTTPException:
            # Keep AI operational with explicit Unavailable telemetry if AQI provider is down
            aqi_context = None

    return await ask_gemini_companion(
        user_query=payload.message,
        city=city,
        aqi_context=aqi_context,
    )
