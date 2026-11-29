import datetime
from sqlalchemy import (
    Column,
    String,
    Integer,
    Boolean,
    DateTime,
    Date,
    ForeignKey,
    UniqueConstraint,
    Index,
)
from sqlalchemy.orm import relationship
from app.database import Base


def utc_now() -> datetime.datetime:
    return datetime.datetime.now(datetime.timezone.utc)


def utc_today() -> datetime.date:
    return datetime.datetime.now(datetime.timezone.utc).date()


class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, index=True)  # Supabase user UUID or explicit guest ID
    email = Column(String, unique=True, index=True, nullable=True)
    name = Column(String, default="Eco Guardian", nullable=False)
    username = Column(String, default="guardian", nullable=False)
    avatar_url = Column(
        String,
        default="https://api.dicebear.com/9.x/avataaars/svg?seed=breathewise",
        nullable=False,
    )
    location = Column(String, default="Seattle, WA", nullable=False)
    is_guest = Column(Boolean, default=False, nullable=False)

    # Gamification Attributes (managed strictly server-side)
    xp = Column(Integer, default=0, nullable=False)
    coins = Column(Integer, default=50, nullable=False)
    level = Column(Integer, default=1, nullable=False)
    level_title = Column(String, default="Leaf Guardian Lvl 1", nullable=False)
    streak_days = Column(Integer, default=1, nullable=False)
    last_active_date = Column(Date, default=utc_today, nullable=False)

    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)

    # Relationships
    lessons = relationship("UserLesson", back_populates="user", cascade="all, delete-orphan")
    missions = relationship("UserMission", back_populates="user", cascade="all, delete-orphan")
    xp_transactions = relationship("XPTransaction", back_populates="user", cascade="all, delete-orphan")

    def award_xp_and_coins(self, xp_delta: int, coins_delta: int) -> None:
        """Apply server-authoritative XP/coin delta and recalculate level."""
        self.xp += xp_delta
        self.coins += coins_delta
        new_lvl = max(1, (self.xp // 250) + 1)
        self.level = new_lvl
        self.level_title = f"Leaf Guardian Lvl {new_lvl}"


class UserLesson(Base):
    __tablename__ = "user_lessons"

    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    lesson_id = Column(String, index=True, nullable=False)  # e.g. "lesson-1-1"
    world_id = Column(String, nullable=False)  # e.g. "world-1"
    completed = Column(Boolean, default=True, nullable=False)
    xp_awarded = Column(Integer, default=50, nullable=False)
    completed_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    user = relationship("User", back_populates="lessons")

    # Anti-Cheat: Prevent duplicate XP / double completion of the same lesson
    __table_args__ = (
        UniqueConstraint("user_id", "lesson_id", name="uq_user_lesson"),
        Index("ix_user_lessons_user_world", "user_id", "world_id"),
    )


class UserMission(Base):
    __tablename__ = "user_missions"

    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    date = Column(Date, default=utc_today, index=True, nullable=False)
    category = Column(String, nullable=False)  # 'check_air' | 'learn' | 'habit'
    title = Column(String, nullable=False)
    description = Column(String, nullable=False)
    progress = Column(Integer, default=0, nullable=False)
    total = Column(Integer, default=1, nullable=False)
    completed = Column(Boolean, default=False, nullable=False)
    claimed = Column(Boolean, default=False, nullable=False)
    xp_reward = Column(Integer, default=25, nullable=False)
    coin_reward = Column(Integer, default=10, nullable=False)
    claimed_at = Column(DateTime(timezone=True), nullable=True)

    user = relationship("User", back_populates="missions")

    # Anti-Cheat: Prevent duplicate mission entries per category per day
    __table_args__ = (
        UniqueConstraint("user_id", "date", "category", name="uq_user_daily_mission"),
        Index("ix_user_missions_user_date", "user_id", "date"),
    )


class XPTransaction(Base):
    """Immutable server-side ledger of every XP/coin award."""
    __tablename__ = "xp_transactions"

    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    source_type = Column(String, nullable=False)  # 'lesson' | 'mission' | 'streak'
    source_id = Column(String, nullable=False)    # e.g. 'lesson-1-1' or '2026-11-29:check_air'
    xp_delta = Column(Integer, nullable=False)
    coins_delta = Column(Integer, default=0, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    user = relationship("User", back_populates="xp_transactions")

    __table_args__ = (
        UniqueConstraint("user_id", "source_type", "source_id", name="uq_user_xp_source"),
    )
