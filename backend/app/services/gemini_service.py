import asyncio
import datetime
import logging
from typing import Any, Dict, Optional
import httpx
from fastapi import HTTPException
from app.config import settings

logger = logging.getLogger("breathewise.gemini")


async def ask_gemini_companion(
    user_query: str,
    city: str,
    aqi_context: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    """
    Calls Google Gemini API with grounded atmospheric telemetry context.
    - Uses bounded retry logic (max 2 attempts) for transient 503 capacity errors.
    - Returns honest HTTP errors when GEMINI_API_KEY is missing, times out, or fails.
    - Never fabricates measurements or substitutes hardcoded AI answers.
    """
    if not settings.gemini_configured:
        raise HTTPException(
            status_code=503,
            detail=(
                "Gemini AI assistant is not configured on the server. "
                "Set GEMINI_API_KEY in backend/.env to enable AI recommendations."
            ),
        )

    aqi_val = aqi_context.get("aqi") if aqi_context else None
    aqi_category = aqi_context.get("category") if aqi_context else "Unavailable"
    pollutants = aqi_context.get("pollutants", []) if aqi_context else []
    telemetry_ts = (
        aqi_context.get("timestamp")
        if aqi_context and aqi_context.get("timestamp")
        else datetime.datetime.now(datetime.timezone.utc).isoformat()
    )

    pollutant_summary = ", ".join(
        f"{p.get('name', p.get('id'))}: {p.get('value')} {p.get('unit', '')} ({p.get('level', '')})"
        for p in pollutants[:6]
    ) or "No pollutant breakdown available"

    grounded_info = {
        "city": city,
        "aqi": aqi_val,
        "category": aqi_category,
        "pollutants": pollutants[:6],
        "source": (aqi_context or {}).get("source", "Open-Meteo Real-time Atmospheric Model"),
        "timestamp": telemetry_ts,
    }

    system_instruction = (
        "You are Aero, an atmospheric science guide in the BreatheWise platform. "
        "Provide practical, scientifically grounded advice on AQI interpretation, "
        "outdoor activity precautions, indoor air quality recommendations, pollution awareness, "
        "sustainable habits, and environmental education.\n"
        f"Real Telemetry Context:\n"
        f"- Location: {city}\n"
        f"- US AQI: {aqi_val if aqi_val is not None else 'Unavailable'} ({aqi_category})\n"
        f"- Pollutants: {pollutant_summary}\n"
        f"- Observation Timestamp: {telemetry_ts}\n"
        "Strict Rules:\n"
        "1. Never invent measurements or claim access to unavailable sensor data.\n"
        "2. If AQI is Unavailable, state clearly that live telemetry is unavailable and give general guidance.\n"
        "3. Keep answers concise, clear, and actionable."
    )

    endpoint = (
        f"https://generativelanguage.googleapis.com/v1beta/models/"
        f"{settings.GEMINI_MODEL}:generateContent?key={settings.GEMINI_API_KEY}"
    )
    payload = {
        "contents": [
            {
                "role": "user",
                "parts": [{"text": f"{system_instruction}\n\nUser Question: {user_query}"}],
            }
        ],
        "generationConfig": {
            "temperature": 0.3,
            "maxOutputTokens": 500,
        },
    }

    max_attempts = 2
    last_status: Optional[int] = None

    for attempt in range(1, max_attempts + 1):
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                resp = await client.post(endpoint, json=payload)

            if resp.status_code == 200:
                result = resp.json()
                candidates = result.get("candidates", [])
                parts = candidates[0].get("content", {}).get("parts", []) if candidates else []
                ai_text = parts[0].get("text", "").strip() if parts else ""
                if not ai_text:
                    raise HTTPException(
                        status_code=502,
                        detail="Gemini AI returned an empty response. Please rephrase your question.",
                    )
                return {
                    "response": ai_text,
                    "grounded_context": grounded_info,
                    "model": settings.GEMINI_MODEL,
                    "timestamp": datetime.datetime.now(datetime.timezone.utc).isoformat(),
                }

            last_status = resp.status_code
            logger.warning(f"Gemini API attempt {attempt} returned HTTP {resp.status_code}")

            if resp.status_code == 404:
                raise HTTPException(
                    status_code=503,
                    detail=(
                        f"Gemini model '{settings.GEMINI_MODEL}' was not found. "
                        "Check GEMINI_MODEL in backend/.env — verify it against "
                        "https://generativelanguage.googleapis.com/v1beta/models."
                    ),
                )
            if resp.status_code == 503 and attempt < max_attempts:
                await asyncio.sleep(0.4)
                continue
            break

        except httpx.TimeoutException:
            logger.warning(f"Gemini API attempt {attempt} timed out")
            if attempt < max_attempts:
                await asyncio.sleep(0.3)
                continue
            raise HTTPException(
                status_code=504,
                detail="Gemini AI request timed out. Please try again in a moment.",
            )
        except HTTPException:
            raise
        except httpx.HTTPError as exc:
            logger.error(f"Gemini HTTP transport error: {exc}")
            raise HTTPException(
                status_code=502,
                detail="Unable to reach Gemini AI service.",
            )

    if last_status == 503:
        raise HTTPException(
            status_code=503,
            detail="Gemini AI is temporarily unavailable due to high provider demand (503). Please try again shortly.",
        )
    if last_status == 429:
        raise HTTPException(
            status_code=429,
            detail="Gemini AI provider rate limit reached. Please wait a moment and try again.",
        )
    raise HTTPException(
        status_code=502,
        detail=f"Gemini AI provider returned an error (HTTP {last_status}).",
    )
