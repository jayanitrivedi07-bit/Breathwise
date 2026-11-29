from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, UserLesson
from app.schemas import UserProfileResponse, UpdateProfileRequest
from app.services.auth_service import get_current_user

router = APIRouter(prefix="/api/users", tags=["User Profiles & Telemetry"])

@router.get("/me", response_model=UserProfileResponse)
def get_user_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Returns the authenticated user's persistent profile, stats, level, and streak.
    """
    lessons_count = db.query(UserLesson).filter(
        UserLesson.user_id == current_user.id,
        UserLesson.completed == True
    ).count()

    return UserProfileResponse(
        id=current_user.id,
        email=current_user.email,
        name=current_user.name,
        username=current_user.username,
        avatar_url=current_user.avatar_url,
        location=current_user.location or "Seattle, WA",
        xp=current_user.xp,
        coins=current_user.coins,
        level=current_user.level,
        level_title=current_user.level_title,
        streak_days=current_user.streak_days,
        lessons_cleared_count=lessons_count,
        is_guest=current_user.is_guest,
    )

@router.put("/me", response_model=UserProfileResponse)
def update_user_profile(
    payload: UpdateProfileRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Updates the authenticated user's profile information.
    """
    if payload.name:
        current_user.name = payload.name.strip()
    if payload.location:
        current_user.location = payload.location.strip()

    db.commit()
    db.refresh(current_user)

    lessons_count = db.query(UserLesson).filter(
        UserLesson.user_id == current_user.id,
        UserLesson.completed == True
    ).count()

    return UserProfileResponse(
        id=current_user.id,
        email=current_user.email,
        name=current_user.name,
        username=current_user.username,
        avatar_url=current_user.avatar_url,
        location=current_user.location,
        xp=current_user.xp,
        coins=current_user.coins,
        level=current_user.level,
        level_title=current_user.level_title,
        streak_days=current_user.streak_days,
        lessons_cleared_count=lessons_count,
        is_guest=current_user.is_guest,
    )
