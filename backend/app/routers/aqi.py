from fastapi import APIRouter, Query, HTTPException
from typing import Optional
from app.schemas import AQIResponse
from app.services.aqi_service import fetch_real_aqi, geocode_city

router = APIRouter(prefix="/api/aqi", tags=["Air Quality Telemetry"])

@router.get("/current", response_model=AQIResponse)
async def get_current_aqi(
    city: Optional[str] = Query("Seattle", description="City name (e.g. Seattle, New York, London, Tokyo)"),
    lat: Optional[float] = Query(None, description="Optional latitude coordinate"),
    lon: Optional[float] = Query(None, description="Optional longitude coordinate")
):
    """
    Fetches real atmospheric air quality from Open-Meteo Air Quality API.
    Provides verified PM2.5, PM10, Ozone, NO2, 24h hourly forecast, and metadata.
    """
    location_name = city
    target_lat = lat
    target_lon = lon

    if target_lat is None or target_lon is None:
        coords = await geocode_city(city)
        if not coords:
            raise HTTPException(status_code=404, detail=f"Location '{city}' could not be resolved.")
        target_lat = coords["lat"]
        target_lon = coords["lon"]
        location_name = coords.get("name", city)

    result = await fetch_real_aqi(target_lat, target_lon, location_name)
    return result
