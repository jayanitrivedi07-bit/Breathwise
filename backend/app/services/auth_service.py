import logging
import re
import time
from typing import Any, Dict, Optional
import httpx
from fastapi import Depends, Header, HTTPException
from jose import JWTError, jwt
from sqlalchemy.orm import Session
from app.config import settings
from app.database import get_db
from app.models import User

logger = logging.getLogger("breathewise.auth")

# Simple in-memory JWKS cache (refreshed every 15 minutes)
_jwks_cache: Dict[str, Any] = {"keys": [], "fetched_at": 0.0}
_JWKS_TTL_SECONDS = 900
_GUEST_TOKEN_RE = re.compile(r"^guest_[A-Za-z0-9_-]{4,48}$")


async def _get_supabase_jwks(force_refresh: bool = False) -> list[dict]:
    now = time.time()
    if not force_refresh and _jwks_cache["keys"] and (now - _jwks_cache["fetched_at"] < _JWKS_TTL_SECONDS):
        return _jwks_cache["keys"]

    jwks_url = settings.jwks_url
    if not jwks_url:
        return []

    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            resp = await client.get(jwks_url)
            if resp.status_code == 200:
                keys = resp.json().get("keys", [])
                _jwks_cache["keys"] = keys
                _jwks_cache["fetched_at"] = now
                return keys
            logger.warning(f"Failed to fetch Supabase JWKS: HTTP {resp.status_code}")
    except Exception as exc:
        logger.warning(f"Error fetching Supabase JWKS: {exc}")
    return _jwks_cache["keys"]


async def verify_supabase_jwt(token: str) -> Dict[str, Any]:
    """
    Verifies a Supabase JWT supporting both HS256 (shared secret) and
    asymmetric JWKS (RS256 / ES256) depending on the token's header algorithm.
    """
    try:
        header = jwt.get_unverified_header(token)
    except JWTError as exc:
        raise HTTPException(status_code=401, detail="Malformed authentication token.") from exc

    alg = header.get("alg", "")
    kid = header.get("kid")

    if alg == "HS256":
        if not settings.SUPABASE_JWT_SECRET or len(settings.SUPABASE_JWT_SECRET.strip()) < 8:
            raise HTTPException(
                status_code=401,
                detail="Server is not configured to verify HS256 Supabase tokens (missing SUPABASE_JWT_SECRET).",
            )
        try:
            payload = jwt.decode(
                token,
                settings.SUPABASE_JWT_SECRET,
                algorithms=["HS256"],
                options={"verify_aud": False},
            )
            return payload
        except JWTError as exc:
            raise HTTPException(status_code=401, detail="Invalid or expired authentication token.") from exc

    if alg in ("RS256", "ES256"):
        if not settings.jwks_url:
            raise HTTPException(
                status_code=401,
                detail="Server is not configured to verify asymmetric Supabase tokens (missing SUPABASE_JWKS_URL / SUPABASE_URL).",
            )
        keys = await _get_supabase_jwks()
        matching_key = next((k for k in keys if not kid or k.get("kid") == kid), None)
        if not matching_key and kid:
            keys = await _get_supabase_jwks(force_refresh=True)
            matching_key = next((k for k in keys if k.get("kid") == kid), None)
        if not matching_key:
            raise HTTPException(status_code=401, detail="Unable to verify token signing key.")
        try:
            payload = jwt.decode(
                token,
                matching_key,
                algorithms=[alg],
                options={"verify_aud": False, "verify_exp": True},
            )
            return payload
        except JWTError as exc:
            raise HTTPException(status_code=401, detail="Invalid or expired authentication token.") from exc

    raise HTTPException(status_code=401, detail=f"Unsupported token signing algorithm: {alg}")


async def get_current_user(
    authorization: Optional[str] = Header(None),
    db: Session = Depends(get_db),
) -> User:
    """
    Strictly verifies the caller's identity from the Authorization Bearer token.
    - Missing or malformed Authorization header -> 401 Unauthorized.
    - Guest tokens (`guest_<id>`) are explicitly separated and only accepted
      when ALLOW_GUEST_MODE=True; they are marked `is_guest=True`.
    - All other Bearer tokens must verify as valid Supabase JWTs.
    """
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=401,
            detail="Authentication required. Provide a valid Bearer token.",
        )

    token = authorization[7:].strip()
    if not token:
        raise HTTPException(status_code=401, detail="Empty authentication token.")

    is_guest = False
    if token.startswith("guest_"):
        if not settings.ALLOW_GUEST_MODE:
            raise HTTPException(
                status_code=401,
                detail="Guest mode is disabled. Please sign in with a registered account.",
            )
        if not _GUEST_TOKEN_RE.match(token):
            raise HTTPException(status_code=401, detail="Invalid guest session token format.")
        is_guest = True
        user_id = token
        user_email = f"{token}@breathewise.local"
        user_name = f"Guest {token[-4:]}"
    else:
        payload = await verify_supabase_jwt(token)
        sub = payload.get("sub")
        if not sub:
            raise HTTPException(status_code=401, detail="Token missing subject claim.")
        user_id = f"supabase_{sub}"
        user_email = payload.get("email") or f"{sub}@users.breathewise.local"
        meta = payload.get("user_metadata") or {}
        user_name = meta.get("full_name") or meta.get("name") or user_email.split("@")[0]

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        user = User(
            id=user_id,
            email=user_email,
            name=user_name,
            username=user_id.replace("supabase_", "").replace("guest_", "guest_")[:20],
            is_guest=is_guest,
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

    return user
