import pytest
import datetime
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
from app.main import app
from app.database import Base, get_db
from app.services.aqi_service import classify_aqi, classify_pollutant
from app.services.gemini_service import generate_grounded_fallback

# Setup in-memory SQLite database with StaticPool for isolated, persistent connection testing
TEST_DATABASE_URL = "sqlite:///:memory:"
test_engine = create_engine(
    TEST_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool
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

# ─── 2. AQI Provider Response Parsing & Classification ────────────────────

def test_aqi_classification_ranges():
    cat, rec = classify_aqi(25)
    assert cat == "Good"
    assert "satisfactory" in rec

    cat, rec = classify_aqi(75)
    assert cat == "Moderate"

    cat, rec = classify_aqi(125)
    assert cat == "Unhealthy for Sensitive Groups"

    cat, rec = classify_aqi(180)
    assert cat == "Unhealthy"

    cat, rec = classify_aqi(250)
    assert cat == "Very Unhealthy"

    cat, rec = classify_aqi(350)
    assert cat == "Hazardous"

def test_pollutant_classification():
    assert classify_pollutant("pm25", 8.0) == "low"
    assert classify_pollutant("pm25", 25.0) == "moderate"
    assert classify_pollutant("pm25", 75.0) == "very-high"

def test_get_current_aqi_valid_city():
    response = client.get("/api/aqi/current?city=Seattle")
    assert response.status_code == 200
    data = response.json()
    assert "aqi" in data
    assert isinstance(data["aqi"], int)
    assert data["aqi"] >= 1
    assert "category" in data
    assert "pollutants" in data
    assert len(data["pollutants"]) >= 4
    assert "timestamp" in data
    assert "source" in data

# ─── 3. Invalid Input Handling ────────────────────────────────────────────

def test_invalid_mission_action_type():
    response = client.post("/api/missions/action", json={"action_type": "invalid_action_hacker"})
    assert response.status_code == 422  # Pydantic validation rejected

def test_invalid_chat_empty_message():
    response = client.post("/api/ai/chat", json={"message": ""})
    assert response.status_code == 422

# ─── 4. User Data Isolation ───────────────────────────────────────────────

def test_user_data_isolation():
    # User 1 requests profile
    headers_user_1 = {"Authorization": "Bearer guest_user_alice"}
    resp1 = client.get("/api/users/me", headers=headers_user_1)
    assert resp1.status_code == 200
    assert resp1.json()["id"] == "guest_user_alice"

    # User 2 requests profile
    headers_user_2 = {"Authorization": "Bearer guest_user_bob"}
    resp2 = client.get("/api/users/me", headers=headers_user_2)
    assert resp2.status_code == 200
    assert resp2.json()["id"] == "guest_user_bob"
    assert resp1.json()["id"] != resp2.json()["id"]

# ─── 5. Anti-Cheat: Duplicate Mission Claims ──────────────────────────────

def test_duplicate_mission_claim_prevention():
    headers = {"Authorization": "Bearer guest_streak_master"}

    # 1. Trigger action to complete check_air
    act_resp = client.post("/api/missions/action", json={"action_type": "check_air"}, headers=headers)
    assert act_resp.status_code == 200
    assert act_resp.json()["completed"] is True

    # 2. Claim reward first time
    claim_resp_1 = client.post("/api/missions/check_air/claim", headers=headers)
    assert claim_resp_1.status_code == 200
    data1 = claim_resp_1.json()
    assert data1["success"] is True
    assert data1["xp_awarded"] > 0
    initial_xp = data1["total_xp"]

    # 3. Duplicate claim attempt must be rejected or award 0 XP
    claim_resp_2 = client.post("/api/missions/check_air/claim", headers=headers)
    assert claim_resp_2.status_code == 200
    data2 = claim_resp_2.json()
    assert data2["success"] is False
    assert data2["xp_awarded"] == 0
    assert data2["total_xp"] == initial_xp  # No fake XP added!

# ─── 6. Anti-Cheat: Duplicate Lesson XP Awards ────────────────────────────

def test_duplicate_lesson_xp_prevention():
    headers = {"Authorization": "Bearer guest_learner_clara"}

    # 1. Complete lesson 1.1 first time
    comp_1 = client.post("/api/lessons/lesson-1-1/complete", headers=headers)
    assert comp_1.status_code == 200
    d1 = comp_1.json()
    assert d1["already_completed"] is False
    assert d1["xp_awarded"] == 50
    first_xp = d1["total_xp"]

    # 2. Duplicate completion attempt
    comp_2 = client.post("/api/lessons/lesson-1-1/complete", headers=headers)
    assert comp_2.status_code == 200
    d2 = comp_2.json()
    assert d2["already_completed"] is True
    assert d2["xp_awarded"] == 0
    assert d2["total_xp"] == first_xp  # Exactly preserved

# ─── 7. AI Provider Fallback when Service Fails ───────────────────────────

def test_ai_fallback_grounded_response():
    # Test grounded fallback generator without network dependency
    fb = generate_grounded_fallback(
        query="Why is PM2.5 dangerous for running?",
        aqi=42,
        category="Good",
        city="Seattle",
        recommendation="Air is great"
    )
    assert "PM2.5" in fb
    assert "Seattle" in fb
    assert len(fb) > 50

def test_ai_chat_endpoint_responds():
    resp = client.post("/api/ai/chat", json={
        "message": "Is it safe to go for a jog today?",
        "city": "Seattle, WA",
        "current_aqi": 32,
        "aqi_category": "Good"
    })
    assert resp.status_code == 200
    data = resp.json()
    assert "response" in data
    assert "grounded_context" in data
    assert data["grounded_context"]["city"] == "Seattle, WA"
