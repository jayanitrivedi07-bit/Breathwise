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
    Text,
)
from sqlalchemy.orm import relationship
from app.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, index=True)  # Supabase user UUID or guest UUID
    email = Column(String, unique=True, index=True, nullable=True)
    name = Column(String, default="Eco Guardian")
    username = Column(String, default="guardian")
    avatar_url = Column(String, default="https://api.dicebear.com/9.x/avataaars/svg?seed=breathewise")
    location = Column(String, default="Seattle, WA")
    
    # Gamification Attributes (managed strictly server-side)
    xp = Column(Integer, default=0, nullable=False)
    coins = Column(Integer, default=50, nullable=False)
    level = Column(Integer, default=1, nullable=False)
    level_title = Column(String, default="Leaf Guardian Lvl 1")
    streak_days = Column(Integer, default=1, nullable=False)
    last_active_date = Column(Date, default=datetime.date.today, nullable=False)
    
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    # Relationships
    lessons = relationship("UserLesson", back_populates="user", cascade="all, delete-orphan")
    missions = relationship("UserMission", back_populates="user", cascade="all, delete-orphan")

class UserLesson(Base):
    __tablename__ = "user_lessons"

    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    lesson_id = Column(String, index=True, nullable=False)  # e.g. "lesson-1-1"
    world_id = Column(String, nullable=False)  # e.g. "world-1"
    completed = Column(Boolean, default=True, nullable=False)
    xp_awarded = Column(Integer, default=50, nullable=False)
    completed_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)

    user = relationship("User", back_populates="lessons")

    # Anti-Cheat: Prevent duplicate XP / double completion of the same lesson
    __table_args__ = (
        UniqueConstraint("user_id", "lesson_id", name="uq_user_lesson"),
    )

class UserMission(Base):
    __tablename__ = "user_missions"

    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    date = Column(Date, default=datetime.date.today, index=True, nullable=False)
    category = Column(String, nullable=False)  # 'check_air' | 'learn' | 'habit'
    title = Column(String, nullable=False)
    description = Column(String, nullable=False)
    progress = Column(Integer, default=0, nullable=False)
    total = Column(Integer, default=1, nullable=False)
    completed = Column(Boolean, default=False, nullable=False)
    claimed = Column(Boolean, default=False, nullable=False)
    xp_reward = Column(Integer, default=25, nullable=False)
    coin_reward = Column(Integer, default=10, nullable=False)
    claimed_at = Column(DateTime, nullable=True)

    user = relationship("User", back_populates="missions")

    # Anti-Cheat: Prevent duplicate mission entries per category per day
    __table_args__ = (
        UniqueConstraint("user_id", "date", "category", name="uq_user_daily_mission"),
    )
