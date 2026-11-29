import datetime
from fastapi import APIRouter, Depends, HTTPException, Path
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, UserMission, XPTransaction, utc_now, utc_today
from app.schemas import (
    DailyMissionsResponse,
    DailyMissionItem,
    MissionActionRequest,
    MissionClaimResponse,
)
from app.services.auth_service import get_current_user

router = APIRouter(prefix="/api/missions", tags=["Daily Missions & Gamification"])

DEFAULT_DAILY_TEMPLATES = [
    {
        "category": "check_air",
        "title": "Check Morning AQI",
        "description": "Inspect real-time air quality in your city today.",
        "total": 1,
        "xp_reward": 20,
        "coin_reward": 10
    },
    {
        "category": "learn",
        "title": "Complete 1 Lesson",
        "description": "Complete any atmospheric science lesson module.",
        "total": 1,
        "xp_reward": 50,
        "coin_reward": 20
    },
    {
        "category": "habit",
        "title": "Log 1 Eco-Habit",
        "description": "Take an active step: bike commute, plant care, or window airing.",
        "total": 1,
        "xp_reward": 30,
        "coin_reward": 15
    }
]

def ensure_daily_missions(db: Session, user: User, today: datetime.date) -> list[UserMission]:
    missions = db.query(UserMission).filter(
        UserMission.user_id == user.id,
        UserMission.date == today
    ).all()

    existing_cats = {m.category for m in missions}
    created_any = False

    for tpl in DEFAULT_DAILY_TEMPLATES:
        if tpl["category"] not in existing_cats:
            new_m = UserMission(
                user_id=user.id,
                date=today,
                category=tpl["category"],
                title=tpl["title"],
                description=tpl["description"],
                progress=0,
                total=tpl["total"],
                completed=False,
                claimed=False,
                xp_reward=tpl["xp_reward"],
                coin_reward=tpl["coin_reward"]
            )
            db.add(new_m)
            created_any = True

    if created_any:
        db.commit()
        missions = db.query(UserMission).filter(
            UserMission.user_id == user.id,
            UserMission.date == today
        ).all()

    return missions

@router.get("/daily", response_model=DailyMissionsResponse)
def get_daily_missions(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Returns today's 3 canonical daily missions for the authenticated user.
    """
    today = utc_today()
    missions = ensure_daily_missions(db, current_user, today)

    # Calculate remaining hours in the day (UTC)
    now = utc_now()
    midnight = datetime.datetime.combine(today + datetime.timedelta(days=1), datetime.time.min, tzinfo=datetime.timezone.utc)
    resets_in = max(1, int((midnight - now).total_seconds() // 3600))

    items = [
        DailyMissionItem(
            category=m.category,
            title=m.title,
            description=m.description,
            progress=m.progress,
            total=m.total,
            completed=m.completed,
            claimed=m.claimed,
            xp_reward=m.xp_reward,
            coin_reward=m.coin_reward
        ) for m in missions
    ]

    return DailyMissionsResponse(
        date=today.isoformat(),
        resets_in_hours=resets_in,
        missions=items
    )

@router.post("/action", response_model=dict)
def register_mission_action(
    payload: MissionActionRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Registers an authentic user action (e.g. checked AQI, finished lesson, logged habit).
    Increments progress on the server and marks mission complete when threshold met.
    """
    today = utc_today()
    ensure_daily_missions(db, current_user, today)

    mission = db.query(UserMission).filter(
        UserMission.user_id == current_user.id,
        UserMission.date == today,
        UserMission.category == payload.action_type
    ).first()

    if not mission:
        raise HTTPException(status_code=404, detail="Mission not found for today")

    if not mission.completed:
        mission.progress = min(mission.total, mission.progress + 1)
        if mission.progress >= mission.total:
            mission.completed = True

        # Update user streak if checking in on a new day
        if current_user.last_active_date < today:
            diff = (today - current_user.last_active_date).days
            if diff == 1:
                current_user.streak_days += 1
            else:
                current_user.streak_days = 1
            current_user.last_active_date = today

        db.commit()
        db.refresh(mission)

    return {
        "category": mission.category,
        "progress": mission.progress,
        "total": mission.total,
        "completed": mission.completed,
        "claimed": mission.claimed
    }

@router.post("/{category}/claim", response_model=MissionClaimResponse)
def claim_mission_reward(
    category: str = Path(..., pattern="^(check_air|learn|habit)$"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Claims the rewards for a completed mission.
    Anti-Cheat Enforcement:
    - Server verifies that mission is truly completed.
    - Server prevents duplicate claims (idempotent / 400 on duplicate).
    - Server calculates new XP, coins, and level.
    """
    today = utc_today()
    mission = db.query(UserMission).filter(
        UserMission.user_id == current_user.id,
        UserMission.date == today,
        UserMission.category == category
    ).first()

    if not mission:
        raise HTTPException(status_code=404, detail=f"No daily mission found for '{category}'")

    if not mission.completed:
        raise HTTPException(status_code=400, detail="Cannot claim an incomplete mission")

    if mission.claimed:
        return MissionClaimResponse(
            category=category,
            xp_awarded=0,
            coin_awarded=0,
            total_xp=current_user.xp,
            total_coins=current_user.coins,
            new_level=current_user.level,
            success=False,
            message="Reward has already been claimed today"
        )

    # Award on server inside a single transaction
    mission.claimed = True
    mission.claimed_at = utc_now()
    db.add(XPTransaction(
        user_id=current_user.id,
        source_type="mission",
        source_id=f"{today.isoformat()}:{category}",
        xp_delta=mission.xp_reward,
        coins_delta=mission.coin_reward,
    ))

    current_user.xp += mission.xp_reward
    current_user.coins += mission.coin_reward
    new_lvl = max(1, (current_user.xp // 250) + 1)
    current_user.level = new_lvl
    current_user.level_title = f"Leaf Guardian Lvl {new_lvl}"

    db.commit()
    db.refresh(current_user)

    return MissionClaimResponse(
        category=category,
        xp_awarded=mission.xp_reward,
        coin_awarded=mission.coin_reward,
        total_xp=current_user.xp,
        total_coins=current_user.coins,
        new_level=current_user.level,
        success=True,
        message=f"Successfully claimed +{mission.xp_reward} XP and +{mission.coin_reward} coins!"
    )
