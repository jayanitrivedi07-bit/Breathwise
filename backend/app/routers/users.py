from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, UserLesson
from app.schemas import UserProfileResponse, UpdateProfileRequest
from app.services.auth_service import get_current_user

router = APIRouter(prefix="/api/users", tags=["User Profiles & Telemetry"])


def _build_profile_response(user: User, db: Session) -> UserProfileResponse:
    """Build UserProfileResponse with live completed lesson count."""
    lessons_count = db.query(UserLesson).filter(
        UserLesson.user_id == user.id,
        UserLesson.completed == True,
    ).count()

    return UserProfileResponse(
        id=user.id,
        email=user.email,
        name=user.name,
        username=user.username,
        avatar_url=user.avatar_url,
        location=user.location or "Seattle, WA",
        xp=user.xp,
        coins=user.coins,
        level=user.level,
        level_title=user.level_title,
        streak_days=user.streak_days,
        lessons_cleared_count=lessons_count,
        is_guest=user.is_guest,
    )


@router.get("/me", response_model=UserProfileResponse)
def get_user_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Returns the authenticated user's persistent profile, stats, level, and streak."""
    return _build_profile_response(current_user, db)


@router.put("/me", response_model=UserProfileResponse)
def update_user_profile(
    payload: UpdateProfileRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Updates the authenticated user's profile information."""
    if payload.name:
        current_user.name = payload.name.strip()
    if payload.location:
        current_user.location = payload.location.strip()

    db.commit()
    db.refresh(current_user)
    return _build_profile_response(current_user, db)
