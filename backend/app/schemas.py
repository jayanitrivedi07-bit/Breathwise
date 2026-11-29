from pydantic import BaseModel, Field
from typing import List, Literal, Optional
import datetime

AQICategory = Literal[
    "Good",
    "Moderate",
    "Unhealthy for Sensitive Groups",
    "Unhealthy",
    "Very Unhealthy",
    "Hazardous",
]
PollutantLevel = Literal["low", "moderate", "high", "very-high"]
LessonStatus = Literal["completed", "in-progress", "available", "locked"]
WorldStatus = Literal["mastered", "in-progress", "available", "locked"]

# ─── AQI Schemas ──────────────────────────────────────────────────────────

class PollutantItem(BaseModel):
    id: str
    name: str
    value: float
    unit: str
    level: PollutantLevel

class HourlyForecastItem(BaseModel):
    time: str
    aqi: int
    category: str

class AQIResponse(BaseModel):
    aqi: int
    category: AQICategory
    location: str
    coordinates: dict
    timestamp: str
    source: str
    freshness: str
    pollutants: List[PollutantItem]
    hourly_forecast: List[HourlyForecastItem]
    recommendation: str

# ─── AI Assistant Schemas ─────────────────────────────────────────────────

class AIChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000)
    city: Optional[str] = "Seattle, WA"
    current_aqi: Optional[int] = None
    aqi_category: Optional[str] = None

class AIChatResponse(BaseModel):
    response: str
    grounded_context: dict
    model: str
    timestamp: str

# ─── Lesson & Curriculum Schemas ──────────────────────────────────────────

class LessonStepItem(BaseModel):
    id: str
    number: int
    title: str
    type: str
    completed: bool

class LessonDetail(BaseModel):
    id: str
    world_id: str
    number: float
    title: str
    description: str
    duration_minutes: int
    xp_reward: int
    status: LessonStatus
    steps: List[LessonStepItem]

class WorldItem(BaseModel):
    id: str
    number: int
    title: str
    theme: str
    icon: str
    color_class: str
    total_nodes: int
    cleared_nodes: int
    status: WorldStatus
    lessons: List[LessonDetail]

class CurriculumResponse(BaseModel):
    worlds: List[WorldItem]
    mastery_percentage: int
    total_lessons_cleared: int
    total_lessons: int

class CompleteLessonResponse(BaseModel):
    lesson_id: str
    xp_awarded: int
    total_xp: int
    new_level: int
    already_completed: bool

# ─── Missions Schemas ─────────────────────────────────────────────────────

class DailyMissionItem(BaseModel):
    category: str  # 'check_air' | 'learn' | 'habit'
    title: str
    description: str
    progress: int
    total: int
    completed: bool
    claimed: bool
    xp_reward: int
    coin_reward: int

class DailyMissionsResponse(BaseModel):
    date: str
    resets_in_hours: int
    missions: List[DailyMissionItem]

class MissionActionRequest(BaseModel):
    action_type: str = Field(..., pattern="^(check_air|learn|habit)$")
    metadata: Optional[dict] = None

class MissionClaimResponse(BaseModel):
    category: str
    xp_awarded: int
    coin_awarded: int
    total_xp: int
    total_coins: int
    new_level: int
    success: bool
    message: str

# ─── User Profile Schemas ─────────────────────────────────────────────────

class UserProfileResponse(BaseModel):
    id: str
    email: Optional[str] = None
    name: str
    username: str
    avatar_url: str
    location: str
    xp: int
    coins: int
    level: int
    level_title: str
    streak_days: int
    lessons_cleared_count: int
    is_guest: bool = False

class UpdateProfileRequest(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=50)
    location: Optional[str] = Field(None, min_length=2, max_length=100)
