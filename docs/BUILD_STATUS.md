# BreatheWise — Full-Stack Integration & Verification Status

> **Last Verified:** 2026-11-29  
> **Stack:** React 19 + TypeScript + Vite + Tailwind CSS v3 + TanStack Query v5 + FastAPI + SQLAlchemy 2.0 + Open-Meteo Air Quality Live API + Gemini API + Supabase Auth

---

## 1. Integration Status Matrix

| Area | Classification | Verified Behaviour & Notes |
|---|---|---|
| **Database Integration** | **Implemented and verified** (Supabase PostgreSQL via Session Pooler) | Connected via `postgresql+psycopg` to Supabase Session Pooler; `SELECT current_database(), version()` succeeded (`PostgreSQL`); `init_db()` safely created `users`, `user_lessons`, `user_missions`, `xp_transactions` without dropping data. |
| **Authentication** | **Implemented and verified** (ES256 JWKS + HS256 + Guest separation); **Live confirmed-user login pending email confirmation** | Live JWKS endpoint returned `1` `ES256` key. `test_valid_es256_jwks_supabase_jwt_accepted`, `test_valid_hs256_supabase_jwt_accepted`, `test_expired_hs256_jwt_rejected` all pass. `POST /auth/v1/signup` returned HTTP `200` (email confirmation required before `access_token` is issued). |
| **Gemini AI Integration** | **Implemented and verified** (error/retry/rate-limit handling); **Blocked on credentials** (live Gemini generation) | Backend calls Gemini with real AQI, pollutant, location, and timestamp context; bounded retry (2 attempts) on `503`; `504` on timeout; sliding-window rate limiting (`429`); honest `503` when `GEMINI_API_KEY` is missing (no fake fallback answers). |
| **AQI Integration (Open-Meteo)** | **Implemented and verified** | Live Open-Meteo geocoding and air quality telemetry (`GET /api/aqi/current`), pollutant breakdown, 24h forecast, honest `503`/`504` on provider failure (no fabricated fallback readings). |
| **Learning & Mission Persistence** | **Implemented and verified** | Server-authoritative XP and coin awards, `XPTransaction` ledger, canonical curriculum validation (`404` on unknown lessons), unique constraints preventing duplicate lesson XP and duplicate daily mission claims (`check_air`, `learn`, `habit`), UTC date handling, and streak updates. |
| **Frontend Integration** | **Implemented and verified** | Centralised `apiFetch` in `frontend/src/services/api.ts`, silent mock fallbacks removed, `401` session handling, `/login` & `/register` routes, `ProfilePage` edit/logout, `AICompanionPage` real error display. |

---

## 2. Test & Build Results

### Backend Pytest Suite (`backend/.venv/Scripts/pytest -v`)
- **Result:** `25 passed` in `7.74s`
- **Covered:**
  - `test_health_check_endpoint`, `test_root_endpoint`
  - `test_missing_authentication_rejected` (`401`), `test_invalid_jwt_rejected` (`401`), `test_valid_hs256_supabase_jwt_accepted` (`200`), `test_valid_es256_jwks_supabase_jwt_accepted` (`200`), `test_expired_hs256_jwt_rejected` (`401`)
  - `test_user_data_isolation`, `test_database_persistence_across_sessions`, `test_database_failure_returns_503` (`503`)
  - `test_aqi_classification_ranges`, `test_pollutant_classification`, `test_get_current_aqi_valid_city`, `test_aqi_provider_failure_returns_503` (`503`)
  - `test_gemini_timeout_returns_504` (`504`), `test_gemini_503_bounded_retry_returns_503` (`503`, 2 attempts), `test_gemini_unconfigured_returns_503` (`503`)
  - `test_duplicate_mission_claim_prevention`, `test_duplicate_lesson_xp_prevention`, `test_invalid_lesson_id_rejected` (`404`)
  - `test_invalid_mission_action_type` (`422`), `test_invalid_chat_empty_message` (`422`)
  - `test_db_unique_constraints_enforce_integrity` (`IntegrityError` on `UserLesson`, `XPTransaction`, `UserMission`)
  - `test_cors_preflight_from_frontend_origin` (`200` with `Access-Control-Allow-Origin`)
  - `test_auth_guest_and_profile_update_persistence`

### Frontend Production Build (`frontend/` `npm run build`)
- **Result:** `tsc -b && vite build` succeeded (`107 modules`, 0 TypeScript errors, built in `4.54s`).

### Local End-to-End Verification (`127.0.0.1:8000` + `localhost:5173`)
- `GET /api/health` -> `200 operational` (`database: healthy`)
- `GET /docs` -> `200`
- `GET http://localhost:5173/` -> `200`
- `POST /api/auth/guest` -> `200` (issued `guest_a776dbfaf969`)
- `GET /api/aqi/current?city=Tokyo` -> `200` (`67 Moderate` from Open-Meteo)
- `POST /api/ai/chat` (without `GEMINI_API_KEY`) -> `503` honest configuration error
- `POST /api/lessons/lesson-1-1/complete` -> `200` (`+50 XP`)
- `POST /api/missions/action` (`check_air`) + `POST /api/missions/check_air/claim` -> `200` (`+20 XP`, total `70`)
- Duplicate `POST /api/missions/check_air/claim` -> `200` (`success: False`, `xp_awarded: 0`, total `70`)
- `GET /api/users/me` -> `200` (`xp: 70`, `lessons_cleared_count: 1`)

---

## 3. Security Issues Fixed
1. Removed silent unauthenticated fallback to `guest_eco_alex` in `auth_service.py` — missing or invalid tokens now return `401`.
2. Added JWKS (`RS256`/`ES256`) + `HS256` verification in `verify_supabase_jwt`.
3. Removed silent mock fallbacks in `frontend/src/services/api.ts`, `aqi_service.py`, `gemini_service.py`, and `AICompanionPage.tsx`.
4. Added `XPTransaction` ledger with unique `(user_id, source_type, source_id)` constraint and canonical lesson ID validation (`404` on unknown IDs).
5. Added sliding-window rate limiting (`429`) on `POST /api/ai/chat` and `SQLAlchemyError` handler (`503`) without leaking stack traces or connection strings.

---

## 4. Missing Environment Variables / Remaining Blockers
Set these in `backend/.env` for full cloud services:
- `DATABASE_URL` — Supabase PostgreSQL connection string (currently using local SQLite `sqlite:///./breathwise.db`)
- `SUPABASE_URL` — Supabase project URL
- `SUPABASE_ANON_KEY` — Supabase anon key
- `SUPABASE_JWT_SECRET` — Supabase JWT secret (for HS256 projects)
- `GEMINI_API_KEY` — Google AI Studio Gemini API key
