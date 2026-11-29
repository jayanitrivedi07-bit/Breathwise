from fastapi import APIRouter, Depends, HTTPException, Path
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models import User, UserLesson, XPTransaction
from app.schemas import CurriculumResponse, CompleteLessonResponse, WorldItem, LessonDetail, LessonStepItem
from app.services.auth_service import get_current_user

router = APIRouter(prefix="/api/lessons", tags=["Curriculum & Learning"])

# Static canonical curriculum definition
CANONICAL_WORLDS = [
    {
        "id": "world-1",
        "number": 1,
        "title": "Understand Air",
        "theme": "Atmospheric Foundations",
        "icon": "air",
        "color_class": "bg-canopy-leaf",
        "total_nodes": 10,
        "lessons": [
            {
                "id": "lesson-1-1",
                "world_id": "world-1",
                "number": 1.1,
                "title": "What Is Air?",
                "description": "Explore the composition of nitrogen, oxygen, and trace gases.",
                "duration_minutes": 8,
                "xp_reward": 50,
                "steps": [
                    {"id": "s1", "number": 1, "title": "Atmospheric Gases", "type": "reading", "completed": True},
                    {"id": "s2", "number": 2, "title": "The Blanket of Earth", "type": "interactive", "completed": True},
                    {"id": "s3", "number": 3, "title": "Check Your Knowledge", "type": "quiz", "completed": True}
                ]
            },
            {
                "id": "lesson-1-2",
                "world_id": "world-1",
                "number": 1.2,
                "title": "Understanding AQI",
                "description": "Learn how the Air Quality Index is calculated and what each threshold indicates.",
                "duration_minutes": 12,
                "xp_reward": 50,
                "steps": [
                    {"id": "s1", "number": 1, "title": "The Yardstick", "type": "reading", "completed": True},
                    {"id": "s2", "number": 2, "title": "Interactive Scale", "type": "interactive", "completed": True},
                    {"id": "s3", "number": 3, "title": "Tactile Match", "type": "match", "completed": True},
                    {"id": "s4", "number": 4, "title": "Real Scenario", "type": "interactive", "completed": False},
                    {"id": "s5", "number": 5, "title": "Mastery Quiz", "type": "quiz", "completed": False}
                ]
            }
        ]
    },
    {
        "id": "world-2",
        "number": 2,
        "title": "Pollution Sources",
        "theme": "Origins & Impact",
        "icon": "factory",
        "color_class": "bg-canopy-amber",
        "total_nodes": 8,
        "lessons": [
            {
                "id": "lesson-2-1",
                "world_id": "world-2",
                "number": 2.1,
                "title": "Smog Roots & Inversions",
                "description": "How thermal inversions trap industrial emissions near ground level.",
                "duration_minutes": 10,
                "xp_reward": 50,
                "steps": [
                    {"id": "s1", "number": 1, "title": "Temperature Inversions", "type": "reading", "completed": True},
                    {"id": "s2", "number": 2, "title": "Simulation Test", "type": "quiz", "completed": True}
                ]
            },
            {
                "id": "lesson-2-2",
                "world_id": "world-2",
                "number": 2.2,
                "title": "PM2.5 vs PM10 Invisible Particles",
                "description": "Understand particulate scale, lung filtration barriers, and aerosol mechanics.",
                "duration_minutes": 14,
                "xp_reward": 50,
                "steps": [
                    {"id": "s1", "number": 1, "title": "Micron Scale", "type": "reading", "completed": True},
                    {"id": "s2", "number": 2, "title": "Alveolar Penetration", "type": "interactive", "completed": False},
                    {"id": "s3", "number": 3, "title": "Forensic Quiz", "type": "quiz", "completed": False}
                ]
            }
        ]
    },
    {
        "id": "world-3",
        "number": 3,
        "title": "Health & Bodies",
        "theme": "Human Physiological Impact",
        "icon": "favorite",
        "color_class": "bg-surface-container-high",
        "total_nodes": 10,
        "lessons": []
    },
    {
        "id": "world-4",
        "number": 4,
        "title": "Climate Systems",
        "theme": "The Big Planetary Picture",
        "icon": "public",
        "color_class": "bg-surface-container-high",
        "total_nodes": 12,
        "lessons": []
    },
    {
        "id": "world-5",
        "number": 5,
        "title": "Take Action",
        "theme": "Community & Sustainable Living",
        "icon": "eco",
        "color_class": "bg-surface-container-high",
        "total_nodes": 10,
        "lessons": []
    }
]

@router.get("", response_model=CurriculumResponse)
def get_curriculum(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Returns full learning worlds & lessons with real per-user completion statuses.
    """
    completed_records = db.query(UserLesson).filter(
        UserLesson.user_id == current_user.id,
        UserLesson.completed == True
    ).all()
    completed_lesson_ids = {r.lesson_id for r in completed_records}

    world_items = []
    total_cleared = 0
    total_lessons_count = 0

    for w in CANONICAL_WORLDS:
        w_lessons = []
        w_cleared = 0
        for l in w.get("lessons", []):
            total_lessons_count += 1
            is_done = l["id"] in completed_lesson_ids
            if is_done:
                w_cleared += 1
                total_cleared += 1

            status = "completed" if is_done else ("in-progress" if w_cleared > 0 or l["id"] == "lesson-1-1" else "available")
            
            # Map steps
            steps = [
                LessonStepItem(
                    id=s["id"],
                    number=s["number"],
                    title=s["title"],
                    type=s["type"],
                    completed=is_done or s.get("completed", False)
                ) for s in l.get("steps", [])
            ]

            w_lessons.append(LessonDetail(
                id=l["id"],
                world_id=l["world_id"],
                number=l["number"],
                title=l["title"],
                description=l["description"],
                duration_minutes=l["duration_minutes"],
                xp_reward=l["xp_reward"],
                status=status,
                steps=steps
            ))

        world_status = "mastered" if (len(w["lessons"]) > 0 and w_cleared == len(w["lessons"])) else ("in-progress" if w_cleared > 0 else ("locked" if w["number"] > 2 else "available"))

        world_items.append(WorldItem(
            id=w["id"],
            number=w["number"],
            title=w["title"],
            theme=w["theme"],
            icon=w["icon"],
            color_class=w["color_class"],
            total_nodes=w["total_nodes"],
            cleared_nodes=w_cleared,
            status=world_status,
            lessons=w_lessons
        ))

    mastery_pct = int((total_cleared / max(1, total_lessons_count)) * 100) if total_lessons_count > 0 else 0

    return CurriculumResponse(
        worlds=world_items,
        mastery_percentage=mastery_pct,
        total_lessons_cleared=total_cleared,
        total_lessons=total_lessons_count
    )

@router.post("/{lesson_id}/complete", response_model=CompleteLessonResponse)
def complete_lesson(
    lesson_id: str = Path(..., description="ID of the completed lesson"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Marks a lesson as completed for the authenticated user and awards XP.
    Anti-Cheat Enforcement: XP is awarded strictly on the server and once per lesson.
    """
    # Check if already completed
    existing = db.query(UserLesson).filter(
        UserLesson.user_id == current_user.id,
        UserLesson.lesson_id == lesson_id
    ).first()

    if existing:
        return CompleteLessonResponse(
            lesson_id=lesson_id,
            xp_awarded=0,
            total_xp=current_user.xp,
            new_level=current_user.level,
            already_completed=True
        )

    # Validate lesson exists in canonical curriculum
    world_id = None
    lesson_xp = 50
    for w in CANONICAL_WORLDS:
        for l in w.get("lessons", []):
            if l["id"] == lesson_id:
                world_id = w["id"]
                lesson_xp = int(l.get("xp_reward", 50))
                break
        if world_id:
            break

    if not world_id:
        raise HTTPException(status_code=404, detail=f"Lesson '{lesson_id}' not found in curriculum.")

    # Award XP strictly on server inside a single transaction
    earned_xp = lesson_xp
    coins_earned = 15
    user_lesson = UserLesson(
        user_id=current_user.id,
        lesson_id=lesson_id,
        world_id=world_id,
        completed=True,
        xp_awarded=earned_xp
    )
    db.add(user_lesson)
    db.add(XPTransaction(
        user_id=current_user.id,
        source_type="lesson",
        source_id=lesson_id,
        xp_delta=earned_xp,
        coins_delta=coins_earned,
    ))

    current_user.xp += earned_xp
    current_user.coins += coins_earned
    # Recalculate level: Level up every 250 XP
    new_lvl = max(1, (current_user.xp // 250) + 1)
    current_user.level = new_lvl
    current_user.level_title = f"Leaf Guardian Lvl {new_lvl}"

    db.commit()
    db.refresh(current_user)

    return CompleteLessonResponse(
        lesson_id=lesson_id,
        xp_awarded=earned_xp,
        total_xp=current_user.xp,
        new_level=current_user.level,
        already_completed=False
    )
