import logging
import uuid
from typing import Optional
import httpx
from fastapi import APIRouter, Depends, Header, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from app.config import settings
from app.database import get_db
from app.models import User
from app.services.auth_service import get_current_user

logger = logging.getLogger("breathewise.auth")
router = APIRouter(prefix="/api/auth", tags=["Authentication"])


class RegisterRequest(BaseModel):
    email: str = Field(..., min_length=5, max_length=254, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    password: str = Field(..., min_length=6, max_length=128)
    full_name: str = Field(..., min_length=2, max_length=60)


class LoginRequest(BaseModel):
    email: str = Field(..., min_length=5, max_length=254, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    password: str = Field(..., min_length=1, max_length=128)


def _require_supabase_client_config():
    if not settings.SUPABASE_URL or not settings.SUPABASE_ANON_KEY:
        raise HTTPException(
            status_code=503,
            detail=(
                "Supabase Auth is not configured on the server. "
                "Set SUPABASE_URL and SUPABASE_ANON_KEY in backend/.env."
            ),
        )


@router.get("/status")
def auth_status():
    """Reports authentication configuration without exposing secrets."""
    return {
        "supabase_configured": bool(settings.SUPABASE_URL and settings.SUPABASE_ANON_KEY),
        "jwt_verification_configured": settings.supabase_configured,
        "guest_mode_enabled": settings.ALLOW_GUEST_MODE,
    }


@router.post("/register")
async def register_user(payload: RegisterRequest):
    """Registers a new user via Supabase Auth (never exposes service-role keys)."""
    _require_supabase_client_config()
    url = f"{settings.SUPABASE_URL.rstrip('/')}/auth/v1/signup"
    headers = {
        "apikey": settings.SUPABASE_ANON_KEY,
        "Content-Type": "application/json",
    }
    body = {
        "email": payload.email,
        "password": payload.password,
        "data": {"full_name": payload.full_name.strip()},
    }
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.post(url, json=body, headers=headers)
    except httpx.TimeoutException:
        raise HTTPException(status_code=504, detail="Authentication service timed out.")
    except httpx.HTTPError as exc:
        logger.error(f"Supabase signup error: {exc}")
        raise HTTPException(status_code=502, detail="Unable to reach authentication service.")

    data = resp.json() if resp.content else {}
    if resp.status_code >= 400:
        msg = data.get("msg") or data.get("error_description") or data.get("message") or "Registration failed."
        raise HTTPException(status_code=resp.status_code, detail=msg)

    return {
        "access_token": data.get("access_token"),
        "refresh_token": data.get("refresh_token"),
        "expires_in": data.get("expires_in"),
        "user": data.get("user"),
        "email_confirmation_required": data.get("access_token") is None,
    }


@router.post("/login")
async def login_user(payload: LoginRequest):
    """Logs in an existing user via Supabase Auth password grant."""
    _require_supabase_client_config()
    url = f"{settings.SUPABASE_URL.rstrip('/')}/auth/v1/token?grant_type=password"
    headers = {
        "apikey": settings.SUPABASE_ANON_KEY,
        "Content-Type": "application/json",
    }
    body = {"email": payload.email, "password": payload.password}
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.post(url, json=body, headers=headers)
    except httpx.TimeoutException:
        raise HTTPException(status_code=504, detail="Authentication service timed out.")
    except httpx.HTTPError as exc:
        logger.error(f"Supabase login error: {exc}")
        raise HTTPException(status_code=502, detail="Unable to reach authentication service.")

    data = resp.json() if resp.content else {}
    if resp.status_code >= 400:
        msg = data.get("error_description") or data.get("msg") or "Invalid email or password."
        raise HTTPException(status_code=401, detail=msg)

    return {
        "access_token": data.get("access_token"),
        "refresh_token": data.get("refresh_token"),
        "expires_in": data.get("expires_in"),
        "user": data.get("user"),
    }


@router.post("/logout")
async def logout_user(authorization: Optional[str] = Header(None)):
    """Revokes the Supabase session if a non-guest Bearer token is provided."""
    if authorization and authorization.startswith("Bearer "):
        token = authorization[7:].strip()
        if token and not token.startswith("guest_") and settings.SUPABASE_URL and settings.SUPABASE_ANON_KEY:
            url = f"{settings.SUPABASE_URL.rstrip('/')}/auth/v1/logout"
            headers = {
                "apikey": settings.SUPABASE_ANON_KEY,
                "Authorization": f"Bearer {token}",
            }
            try:
                async with httpx.AsyncClient(timeout=5.0) as client:
                    await client.post(url, headers=headers)
            except Exception as exc:
                logger.warning(f"Supabase logout request failed: {exc}")
    return {"success": True}


@router.post("/guest")
def create_guest_session(db: Session = Depends(get_db)):
    """
    Explicitly creates an unauthenticated guest session (clearly separated from Supabase Auth).
    """
    if not settings.ALLOW_GUEST_MODE:
        raise HTTPException(status_code=403, detail="Guest mode is disabled.")

    guest_token = f"guest_{uuid.uuid4().hex[:12]}"
    user = User(
        id=guest_token,
        email=f"{guest_token}@breathewise.local",
        name=f"Guest {guest_token[-4:]}",
        username=guest_token[:20],
        is_guest=True,
        xp=0,
        coins=50,
        level=1,
        level_title="Leaf Guardian Lvl 1",
        streak_days=1,
        location="Seattle, WA",
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return {
        "access_token": guest_token,
        "is_guest": True,
        "user_id": user.id,
        "name": user.name,
    }


@router.get("/me")
def verify_session(current_user: User = Depends(get_current_user)):
    """Verifies the active token and returns identity metadata."""
    return {
        "id": current_user.id,
        "email": current_user.email,
        "name": current_user.name,
        "is_guest": current_user.is_guest,
    }
