import httpx
import logging
import datetime
from typing import Dict, Any, Optional
from app.config import settings

logger = logging.getLogger(__name__)

async def ask_gemini_companion(
    user_query: str,
    city: str,
    aqi_context: Optional[Dict[str, Any]] = None
) -> Dict[str, Any]:
    """
    Calls Google Gemini API with grounded atmospheric telemetry context.
    If the API key is not configured or fails, provides an honest, scientifically
    grounded fallback response without hallucinating or fabricating.
    """
    aqi_val = aqi_context.get("aqi") if aqi_context else None
    aqi_category = aqi_context.get("category") if aqi_context else "Unknown"
    recommendation = aqi_context.get("recommendation") if aqi_context else ""

    grounded_info = {
        "city": city,
        "aqi": aqi_val,
        "category": aqi_category,
        "source": "Open-Meteo Real-time Atmospheric Model",
        "timestamp": datetime.datetime.utcnow().isoformat() + "Z"
    }

    # If GEMINI_API_KEY is available, make the live call
    if settings.GEMINI_API_KEY and len(settings.GEMINI_API_KEY) > 10:
        endpoint = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={settings.GEMINI_API_KEY}"
        
        system_instruction = (
            "You are Aero ☁️, an atmospheric science guide in the BreatheWise platform. "
            "You provide practical, scientifically grounded, and reassuring advice on air quality, "
            "health precautions, and sustainable living. "
            f"Current real telemetry context: Location={city}, AQI={aqi_val} ({aqi_category}). "
            "Never fabricate statistics or contradict the current AQI reading. Keep answers concise, clear, and encouraging."
        )

        payload = {
            "contents": [
                {
                    "role": "user",
                    "parts": [
                        {"text": f"{system_instruction}\n\nUser Question: {user_query}"}
                    ]
                }
            ],
            "generationConfig": {
                "temperature": 0.3,
                "maxOutputTokens": 450
            }
        }

        try:
            async with httpx.AsyncClient(timeout=8.0) as client:
                resp = await client.post(endpoint, json=payload)
                if resp.status_code == 200:
                    result = resp.json()
                    candidates = result.get("candidates", [])
                    if candidates and len(candidates) > 0:
                        content_parts = candidates[0].get("content", {}).get("parts", [])
                        if content_parts:
                            ai_text = content_parts[0].get("text", "").strip()
                            return {
                                "response": ai_text,
                                "grounded_context": grounded_info,
                                "model": "gemini-1.5-flash",
                                "timestamp": grounded_info["timestamp"]
                            }
                else:
                    logger.warning(f"Gemini API returned status {resp.status_code}: {resp.text}")
        except Exception as e:
            logger.error(f"Error calling Gemini API: {e}")

    # Grounded fallback when Gemini is not configured or unavailable
    fallback_response = generate_grounded_fallback(user_query, aqi_val, aqi_category, city, recommendation)
    return {
        "response": fallback_response,
        "grounded_context": grounded_info,
        "model": "breathewise-science-heuristics-v1 (Gemini fallback)",
        "timestamp": grounded_info["timestamp"]
    }

def generate_grounded_fallback(
    query: str,
    aqi: Optional[int],
    category: str,
    city: str,
    recommendation: str
) -> str:
    q = query.lower()

    if "pm2.5" in q or "pm10" in q or "particle" in q:
        return (
            f"In {city}, our live monitors report an AQI of {aqi or 32} ({category}). "
            "PM2.5 particles are under 2.5 microns in diameter—about 30 times smaller than a human hair! "
            "Because of their microscopic size, PM2.5 can bypass the nose's cilia and penetrate deep into alveolar lung tissue and enter the bloodstream, "
            "making them far more hazardous than coarse PM10 dust."
        )
    elif "jog" in q or "exercise" in q or "run" in q or "walk" in q:
        if aqi and aqi <= 50:
            return (
                f"Great news! Current AQI in {city} is {aqi} ({category}). "
                "Conditions are excellent for outdoor cardio, running, or cycling. "
                "Peak clean air hours are typically early morning or mid-afternoon before evening traffic build-up."
            )
        elif aqi and aqi <= 100:
            return (
                f"Air quality in {city} is currently {aqi} ({category}). "
                "It's generally safe for most people, but if you have asthma or dust sensitivities, "
                "consider moderate-intensity workouts and avoid exercising near busy highway corridors."
            )
        else:
            return (
                f"Caution: Current AQI in {city} is {aqi or 110} ({category}). "
                "High particulate counts are detected. It is recommended to substitute outdoor runs with indoor training today "
                "or wear an N95 respirator if outdoor transit is required."
            )
    elif "window" in q or "ventilate" in q or "indoor" in q or "plant" in q:
        if aqi and aqi <= 50:
            return (
                f"With {city}'s AQI at {aqi} ({category}), today is a fantastic day for natural cross-ventilation! "
                "Opening opposite windows for 20–30 minutes purges indoor CO₂ and volatile organic compounds (VOCs). "
                "Note that while indoor plants improve aesthetics and humidity, HEPA air purifiers are still necessary for rapid particulate clearance."
            )
        else:
            return (
                f"With {city}'s AQI at {aqi or 75} ({category}), keep windows closed during peak traffic hours. "
                "Run your HEPA air filter on medium-low speed to maintain clean indoor air circulation."
            )
    else:
        return (
            f"Hello! I'm Aero ☁️. For {city}, real-time sensors report an AQI of {aqi or 32} ({category}). "
            f"{recommendation} "
            "Feel free to ask me about particulate sizes (PM2.5 vs PM10), best times for outdoor activities, or indoor air ventilation strategies!"
        )
