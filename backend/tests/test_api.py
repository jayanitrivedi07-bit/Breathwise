import base64
import datetime
from unittest.mock import AsyncMock, MagicMock, patch
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import ec
import httpx
import pytest
from fastapi.testclient import TestClient
from jose import jwt
from sqlalchemy import create_engine
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.config import settings
from app.database import Base, get_db
from app.main import app
from app.models import User, UserLesson, UserMission, XPTransaction
from app.services.aqi_service import classify_aqi, classify_pollutant

TEST_DATABASE_URL = "sqlite:///:memory:"
test_engine = create_engine(
    TEST_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)


@pytest.fixture(scope="session", autouse=True)
def setup_test_db():
    Base.metadata.create_all(bind=test_engine)
    yield
    Base.metadata.drop_all(bind=test_engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db
client = TestClient(app)


# ─── 1. Health & Main Endpoints ───────────────────────────────────────────

def test_health_check_endpoint():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "operational"
    assert "database" in data
    assert "aqi_provider" in data


def test_root_endpoint():
    response = client.get("/")
    assert response.status_code == 200
    assert "docs" in response.json()


# ─── 2. Authentication & JWT Validation ───────────────────────────────────

def test_missing_authentication_rejected():
    resp = client.get("/api/users/me")
    assert resp.status_code == 401

    resp_missions = client.get("/api/missions/daily")
    assert resp_missions.status_code == 401


def test_invalid_jwt_rejected():
    resp = client.get(
        "/api/users/me",
        headers={"Authorization": "Bearer not.a.valid.jwt"},
    )
    assert resp.status_code == 401


def test_valid_hs256_supabase_jwt_accepted(monkeypatch):
    secret = "test-super-secret-jwt-key-123456"
    monkeypatch.setattr(settings, "SUPABASE_JWT_SECRET", secret)
    token = jwt.encode(
        {
            "sub": "user-uuid-123",
            "email": "jwtuser@example.com",
            "user_metadata": {"full_name": "JWT Tester"},
            "exp": datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=1),
        },
        secret,
        algorithm="HS256",
    )
    resp = client.get("/api/users/me", headers={"Authorization": f"Bearer {token}"})
    assert resp.status_code == 200
    data = resp.json()
    assert data["id"] == "supabase_user-uuid-123"
    assert data["is_guest"] is False


def test_valid_es256_jwks_supabase_jwt_accepted(monkeypatch):
    priv = ec.generate_private_key(ec.SECP256R1())
    pub = priv.public_key()
    nums = pub.public_numbers()

    def b64u(n: int) -> str:
        return base64.urlsafe_b64encode(n.to_bytes(32, "big")).rstrip(b"=").decode()

    jwk_pub = {
        "kty": "EC",
        "crv": "P-256",
        "use": "sig",
        "alg": "ES256",
        "kid": "es256-test-kid",
        "x": b64u(nums.x),
        "y": b64u(nums.y),
    }
    priv_pem = priv.private_bytes(
        serialization.Encoding.PEM,
        serialization.PrivateFormat.PKCS8,
        serialization.NoEncryption(),
    )
    token = jwt.encode(
        {
            "sub": "ec-uuid-999",
            "email": "es256@example.com",
            "user_metadata": {"full_name": "ES256 User"},
            "exp": datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=1),
        },
        priv_pem,
        algorithm="ES256",
        headers={"kid": "es256-test-kid"},
    )

    monkeypatch.setattr(settings, "SUPABASE_JWKS_URL", "https://example.supabase.co/auth/v1/.well-known/jwks.json")
    with patch("app.services.auth_service._get_supabase_jwks", AsyncMock(return_value=[jwk_pub])):
        resp = client.get("/api/users/me", headers={"Authorization": f"Bearer {token}"})
        assert resp.status_code == 200
        data = resp.json()
        assert data["id"] == "supabase_ec-uuid-999"
        assert data["is_guest"] is False


def test_expired_hs256_jwt_rejected(monkeypatch):
    secret = "test-super-secret-jwt-key-123456"
    monkeypatch.setattr(settings, "SUPABASE_JWT_SECRET", secret)
    expired_token = jwt.encode(
        {
            "sub": "expired-user",
            "exp": datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(minutes=5),
        },
        secret,
        algorithm="HS256",
    )
    resp = client.get("/api/users/me", headers={"Authorization": f"Bearer {expired_token}"})
    assert resp.status_code == 401


# ─── 3. User Data Isolation & DB Persistence ──────────────────────────────

def test_user_data_isolation():
    headers_user_1 = {"Authorization": "Bearer guest_user_alice"}
    resp1 = client.get("/api/users/me", headers=headers_user_1)
    assert resp1.status_code == 200
    assert resp1.json()["id"] == "guest_user_alice"

    headers_user_2 = {"Authorization": "Bearer guest_user_bob"}
    resp2 = client.get("/api/users/me", headers=headers_user_2)
    assert resp2.status_code == 200
    assert resp2.json()["id"] == "guest_user_bob"
    assert resp1.json()["id"] != resp2.json()["id"]


def test_database_persistence_across_sessions():
    headers = {"Authorization": "Bearer guest_persist_check"}
    comp = client.post("/api/lessons/lesson-1-2/complete", headers=headers)
    assert comp.status_code == 200
    assert comp.json()["xp_awarded"] == 50

    # Verify persistence in a brand-new SQLAlchemy session
    db = TestingSessionLocal()
    try:
        user = db.query(User).filter(User.id == "guest_persist_check").first()
        assert user is not None
        assert user.xp == 50
        tx = db.query(XPTransaction).filter(XPTransaction.user_id == "guest_persist_check").first()
        assert tx is not None
        assert tx.source_type == "lesson"
        assert tx.xp_delta == 50
    finally:
        db.close()


def test_database_failure_returns_503():
    mock_session = MagicMock()
    mock_session.query.side_effect = SQLAlchemyError("Simulated connection drop")

    def failing_db():
        yield mock_session

    app.dependency_overrides[get_db] = failing_db
    try:
        resp = client.get("/api/users/me", headers={"Authorization": "Bearer guest_any_user"})
        assert resp.status_code == 503
    finally:
        app.dependency_overrides[get_db] = override_get_db


# ─── 4. AQI Provider Parsing & Failure Handling ───────────────────────────

def test_aqi_classification_ranges():
    cat, rec = classify_aqi(25)
    assert cat == "Good"
    assert "satisfactory" in rec

    assert classify_aqi(75)[0] == "Moderate"
    assert classify_aqi(125)[0] == "Unhealthy for Sensitive Groups"
    assert classify_aqi(180)[0] == "Unhealthy"
    assert classify_aqi(250)[0] == "Very Unhealthy"
    assert classify_aqi(350)[0] == "Hazardous"


def test_pollutant_classification():
    assert classify_pollutant("pm25", 8.0) == "low"
    assert classify_pollutant("pm25", 25.0) == "moderate"
    assert classify_pollutant("pm25", 75.0) == "very-high"


def test_get_current_aqi_valid_city():
    response = client.get("/api/aqi/current?city=Seattle")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data["aqi"], int)
    assert data["aqi"] >= 1
    assert len(data["pollutants"]) >= 4
    assert "timestamp" in data
    assert "source" in data


def test_aqi_provider_failure_returns_503():
    with patch("app.services.aqi_service.httpx.AsyncClient.get", side_effect=httpx.ConnectError("Network down")):
        resp = client.get("/api/aqi/current?lat=47.6&lon=-122.3")
        assert resp.status_code == 503


# ─── 5. Gemini AI Timeout, 503 & Unconfigured Handling ────────────────────

def test_gemini_timeout_returns_504(monkeypatch):
    monkeypatch.setattr(settings, "GEMINI_API_KEY", "test-gemini-key-123456")
    with patch("app.services.gemini_service.httpx.AsyncClient.post", side_effect=httpx.TimeoutException("Timed out")):
        resp = client.post(
            "/api/ai/chat",
            json={"message": "Is it safe to jog?", "city": "Seattle", "current_aqi": 32, "aqi_category": "Good"},
        )
        assert resp.status_code == 504


def test_gemini_503_bounded_retry_returns_503(monkeypatch):
    monkeypatch.setattr(settings, "GEMINI_API_KEY", "test-gemini-key-123456")
    mock_resp = MagicMock()
    mock_resp.status_code = 503
    mock_resp.text = "Service Unavailable"
    mock_post = AsyncMock(return_value=mock_resp)

    with patch("app.services.gemini_service.httpx.AsyncClient.post", mock_post):
        resp = client.post(
            "/api/ai/chat",
            json={"message": "Explain PM2.5", "city": "Seattle", "current_aqi": 32, "aqi_category": "Good"},
        )
        assert resp.status_code == 503
        # Bounded retry: 2 attempts, never endless
        assert mock_post.call_count == 2


# ─── 6. Anti-Cheat & XP Integrity ─────────────────────────────────────────

def test_duplicate_mission_claim_prevention():
    headers = {"Authorization": "Bearer guest_streak_master"}

    act_resp = client.post("/api/missions/action", json={"action_type": "check_air"}, headers=headers)
    assert act_resp.status_code == 200
    assert act_resp.json()["completed"] is True

    claim_resp_1 = client.post("/api/missions/check_air/claim", headers=headers)
    assert claim_resp_1.status_code == 200
    data1 = claim_resp_1.json()
    assert data1["success"] is True
    assert data1["xp_awarded"] > 0
    initial_xp = data1["total_xp"]

    claim_resp_2 = client.post("/api/missions/check_air/claim", headers=headers)
    assert claim_resp_2.status_code == 200
    data2 = claim_resp_2.json()
    assert data2["success"] is False
    assert data2["xp_awarded"] == 0
    assert data2["total_xp"] == initial_xp


def test_duplicate_lesson_xp_prevention():
    headers = {"Authorization": "Bearer guest_learner_clara"}

    comp_1 = client.post("/api/lessons/lesson-1-1/complete", headers=headers)
    assert comp_1.status_code == 200
    d1 = comp_1.json()
    assert d1["already_completed"] is False
    assert d1["xp_awarded"] == 50
    first_xp = d1["total_xp"]

    comp_2 = client.post("/api/lessons/lesson-1-1/complete", headers=headers)
    assert comp_2.status_code == 200
    d2 = comp_2.json()
    assert d2["already_completed"] is True
    assert d2["xp_awarded"] == 0
    assert d2["total_xp"] == first_xp


def test_invalid_lesson_id_rejected():
    headers = {"Authorization": "Bearer guest_learner_clara"}
    resp = client.post("/api/lessons/fake-hacked-lesson/complete", headers=headers)
    assert resp.status_code == 404


# ─── 7. API Input Validation ──────────────────────────────────────────────

def test_invalid_mission_action_type():
    headers = {"Authorization": "Bearer guest_validator_user"}
    response = client.post(
        "/api/missions/action",
        json={"action_type": "invalid_action_hacker"},
        headers=headers,
    )
    assert response.status_code == 422


def test_invalid_chat_empty_message():
    response = client.post("/api/ai/chat", json={"message": ""})
    assert response.status_code == 422


# ─── 8. Additional Integration Tests (DB Constraints, CORS, Auth Flow) ────

def test_db_unique_constraints_enforce_integrity():
    db = TestingSessionLocal()
    try:
        uid = "guest_constraint_test"
        db.add(User(id=uid, email=f"{uid}@breathewise.local", is_guest=True))
        db.commit()

        # Duplicate UserLesson violates uq_user_lesson
        db.add(UserLesson(user_id=uid, lesson_id="lesson-1-1", world_id="world-1"))
        db.commit()
        db.add(UserLesson(user_id=uid, lesson_id="lesson-1-1", world_id="world-1"))
        with pytest.raises(IntegrityError):
            db.commit()
        db.rollback()

        # Duplicate XPTransaction violates uq_user_xp_source
        db.add(XPTransaction(user_id=uid, source_type="lesson", source_id="lesson-1-1", xp_delta=50))
        db.commit()
        db.add(XPTransaction(user_id=uid, source_type="lesson", source_id="lesson-1-1", xp_delta=50))
        with pytest.raises(IntegrityError):
            db.commit()
        db.rollback()

        # Duplicate UserMission violates uq_user_daily_mission
        today = datetime.date.today()
        db.add(UserMission(user_id=uid, date=today, category="check_air", title="T", description="D"))
        db.commit()
        db.add(UserMission(user_id=uid, date=today, category="check_air", title="T", description="D"))
        with pytest.raises(IntegrityError):
            db.commit()
        db.rollback()
    finally:
        db.close()


def test_cors_preflight_from_frontend_origin():
    resp = client.options(
        "/api/aqi/current",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "GET",
        },
    )
    assert resp.status_code == 200
    assert resp.headers.get("access-control-allow-origin") in ("*", "http://localhost:5173")


def test_gemini_unconfigured_returns_503(monkeypatch):
    monkeypatch.setattr(settings, "GEMINI_API_KEY", "")
    resp = client.post(
        "/api/ai/chat",
        json={"message": "How is the air?", "city": "Seattle", "current_aqi": 30, "aqi_category": "Good"},
    )
    assert resp.status_code == 503


def test_auth_guest_and_profile_update_persistence():
    guest = client.post("/api/auth/guest")
    assert guest.status_code == 200
    token = guest.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    upd = client.put("/api/users/me", json={"name": "Jayani Tester", "location": "Tokyo, Japan"}, headers=headers)
    assert upd.status_code == 200
    assert upd.json()["name"] == "Jayani Tester"
    assert upd.json()["location"] == "Tokyo, Japan"

    fetched = client.get("/api/users/me", headers=headers)
    assert fetched.status_code == 200
    assert fetched.json()["name"] == "Jayani Tester"
    assert fetched.json()["location"] == "Tokyo, Japan"


# ─── 9. Rate Limiting, Curriculum & Gemini 404 Edge Cases ─────────────────

def test_gemini_404_returns_503(monkeypatch):
    monkeypatch.setattr(settings, "GEMINI_API_KEY", "test-gemini-key-123456")
    mock_resp = MagicMock()
    mock_resp.status_code = 404
    mock_resp.text = "Model not found"

    with patch("app.services.gemini_service.httpx.AsyncClient.post", AsyncMock(return_value=mock_resp)):
        resp = client.post(
            "/api/ai/chat",
            json={"message": "How is air quality?", "city": "Seattle", "current_aqi": 30, "aqi_category": "Good"},
        )
        assert resp.status_code == 503
        assert "not found" in resp.json()["detail"].lower()


def test_ai_rate_limit_enforced(monkeypatch):
    from app.routers import ai as ai_router

    ai_router._rate_buckets.clear()
    monkeypatch.setattr(settings, "AI_RATE_LIMIT_PER_MINUTE", 1)
    monkeypatch.setattr(settings, "GEMINI_API_KEY", "test-gemini-key-123456")

    mock_resp = MagicMock()
    mock_resp.status_code = 200
    mock_resp.json.return_value = {
        "candidates": [{"content": {"parts": [{"text": "Air quality is good today."}]}}]
    }

    with patch("app.services.gemini_service.httpx.AsyncClient.post", AsyncMock(return_value=mock_resp)):
        r1 = client.post(
            "/api/ai/chat",
            json={"message": "First question", "city": "Seattle", "current_aqi": 30, "aqi_category": "Good"},
        )
        assert r1.status_code == 200

        r2 = client.post(
            "/api/ai/chat",
            json={"message": "Second question", "city": "Seattle", "current_aqi": 30, "aqi_category": "Good"},
        )
        assert r2.status_code == 429

    ai_router._rate_buckets.clear()


def test_curriculum_endpoint_returns_worlds():
    headers = {"Authorization": "Bearer guest_curriculum_tester"}
    resp = client.get("/api/lessons", headers=headers)
    assert resp.status_code == 200
    data = resp.json()
    assert len(data["worlds"]) == 5
    assert data["total_lessons"] >= 4
    assert 0 <= data["mastery_percentage"] <= 100


def test_auth_status_endpoint():
    resp = client.get("/api/auth/status")
    assert resp.status_code == 200
    data = resp.json()
    assert "supabase_configured" in data
    assert "jwt_verification_configured" in data
    assert "guest_mode_enabled" in data
