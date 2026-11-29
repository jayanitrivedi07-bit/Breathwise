from fastapi import APIRouter, HTTPException
from app.schemas import AIChatRequest, AIChatResponse
from app.services.gemini_service import ask_gemini_companion
from app.services.aqi_service import fetch_real_aqi, geocode_city

router = APIRouter(prefix="/api/ai", tags=["AI Atmospheric Companion"])

@router.post("/chat", response_model=AIChatResponse)
async def chat_with_aero(payload: AIChatRequest):
    """
    Submits user atmospheric query to Gemini AI with live AQI context.
    Safely falls back if Gemini API is unavailable or unconfigured.
    """
    city = payload.city or "Seattle, WA"
    aqi_context = None

    if payload.current_aqi is not None and payload.aqi_category:
        aqi_context = {
            "aqi": payload.current_aqi,
            "category": payload.aqi_category,
            "recommendation": ""
        }
    else:
        # Fetch fresh live AQI context for the requested city
        coords = await geocode_city(city)
        if coords:
            aqi_data = await fetch_real_aqi(coords["lat"], coords["lon"], coords["name"])
            aqi_context = {
                "aqi": aqi_data["aqi"],
                "category": aqi_data["category"],
                "recommendation": aqi_data["recommendation"]
            }

    response_data = await ask_gemini_companion(
        user_query=payload.message,
        city=city,
        aqi_context=aqi_context
    )

    return response_data
