# BreatheWise 🌿

> **Atmospheric Intelligence & Climate Action Platform**  
> *Translating invisible particulate telemetry into daily health superpowers through gamified environmental science and grounded AI.*

---

## 🌟 Executive Overview

**BreatheWise** is a full-stack atmospheric intelligence and climate resilience platform. Rather than passive, abstract air quality charts, BreatheWise turns live air quality telemetry into evidence-based personal habits, interactive learning journeys, and scientifically grounded AI recommendations.

### Key Pillars:
1. **Real-Time Atmospheric Telemetry (Zero Fabrication):** Direct integration with the **Open-Meteo Air Quality Live API** and geocoding services. Provides live multi-pollutant measurements (PM2.5, PM10, O3, NO2, SO2, CO), honest source attribution, and 24-hour predictive dispersion modeling to help urban residents plan outdoor activities and ventilation safely.
2. **AI Companion Aero (Grounded & Guardrailed):** Powered by **Google Gemini 3.5 Flash Lite** on the backend. Every response synthesizes actual local AQI values and pollutant concentrations with peer-reviewed WHO and EPA guidance—turning raw urban pollution telemetry into actionable health decisions without hallucinations.
3. **Anti-Cheat Gamified Learning Universe:** Server-validated XP awards and daily mission claims with database-level uniqueness constraints (`XPTransaction` ledger), turning daily air-quality awareness and sustainable eco-habits into measurable long-term behavior change.
4. **Warm Canopy Design System:** Crafted faithfully from Google Stitch design exports using Plus Jakarta Sans, soft leaf greens, warm ambers, accessible semantic markup, and responsive layouts.

---

## 🏗️ Full-Stack Architecture

```
┌────────────────────────────────────────────────────────────────────────┐
│                        BreatheWise Client (SPA)                        │
│   React 19 + TypeScript + Vite + Tailwind CSS (Warm Canopy Theme)     │
│   TanStack Query v5 + React Router v7 + Lucide / Material Symbols      │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ HTTP / JSON API
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                      FastAPI Backend Services                          │
│   Pydantic v2 • Lifespan DB Engine • CORS • Centralized Error Handler   │
├─────────────────────┬────────────────────┬─────────────────────────────┤
│   Telemetry Service │   AI Service       │   Gamification & Auth       │
│   (Open-Meteo API)  │   (Gemini + Guard) │   (JWT + Server Anti-Cheat) │
└──────────┬──────────┴─────────┬──────────┴──────────────┬──────────────┘
           │                    │                         │
           ▼                    ▼                         ▼
┌────────────────────┐ ┌───────────────────┐  ┌───────────────────────────┐
│ Open-Meteo Live    │ │ Google Gemini 3.5 │  │ Supabase PostgreSQL       │
│ Geocoding & AQI    │ │ Flash-Lite (Backend)│  │ + Auth (ES256 JWKS/HS256) │
└────────────────────┘ └───────────────────┘  └───────────────────────────┘
```

---

## 📂 Project Structure

```
Breathwise-1/
├── frontend/                          ← React 19 + TypeScript + Vite SPA
│   ├── src/
│   │   ├── components/layout/         ← AppShell, Header, Sidebar
│   │   ├── components/ui/             ← 12 Atomic Warm Canopy UI Primitives
│   │   ├── pages/                     ← LandingPage, HomePage, AirQualityPage,
│   │   │                                AICompanionPage, ExplorePage, LessonPage,
│   │   │                                QuestsPage, ProgressPage, ProfilePage
│   │   ├── services/api.ts            ← Resilient API Client Layer
│   │   └── types/index.ts             ← Strict Domain TypeScript Types
│   ├── tailwind.config.ts             ← Warm Canopy design tokens
│   ├── vite.config.ts                 ← Vite build & chunking configuration
│   └── vercel.json                    ← Vercel SPA routing deployment config
├── backend/                           ← Python FastAPI Backend Service
│   ├── app/
│   │   ├── main.py                    ← FastAPI app, CORS, lifespan & error handlers
│   │   ├── config.py                  ← Environment settings (Pydantic Settings)
│   │   ├── database.py                ← SQLAlchemy engine & session factory
│   │   ├── models.py                  ← ORM models with anti-cheat constraints
│   │   ├── schemas.py                 ← Pydantic request/response schemas
│   │   ├── routers/                   ← health, auth, aqi, ai, lessons, missions, users
│   │   └── services/                  ← Open-Meteo AQI service, Gemini AI service, auth
│   ├── tests/
│   │   └── test_api.py                ← Comprehensive 29-test Pytest integration suite
│   ├── requirements.txt               ← Python dependencies
│   ├── Dockerfile                     ← Production container specification
│   └── render.yaml                    ← Render deployment blueprint
└── docs/
    └── BUILD_STATUS.md                ← Milestone tracking & test verification report
```

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Node.js** (v18+)
- **Python** (v3.10+)

### 2. Backend Setup
```bash
cd backend

# Create and activate virtual environment
python -m venv .venv

# Windows:
.\.venv\Scripts\activate
# macOS/Linux:
# source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start FastAPI development server
uvicorn app.main:app --reload --port 8000
```
- Interactive API Documentation: [http://localhost:8000/docs](http://localhost:8000/docs)
- Alternative Redoc: [http://localhost:8000/redoc](http://localhost:8000/redoc)
- Health Check: [http://localhost:8000/api/health](http://localhost:8000/api/health)

### 3. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Start Vite development server
npm run dev
# → http://localhost:5173
```

---

## 🧪 Testing & Validation

### Backend Pytest Suite
Run the automated test suite covering Supabase JWT (ES256 JWKS & HS256), AQI parsing, user data isolation, DB unique constraints, anti-cheat XP awards, duplicate daily mission claim prevention, rate limiting, and AI error handling:
```bash
cd backend
pytest -v
```
**Results:** **29 of 29 tests passing.**

### Frontend Production Build & Typecheck
```bash
cd frontend
npm run build
```
**Results:** **0 TypeScript errors, production bundle generated cleanly.**

---

## 🔒 Security & Data Integrity

- **Zero Client-Side Trust:** All XP, coin awards, and daily mission completions are verified and calculated on the server.
- **Database Anti-Cheat Constraints:**
  - `(user_id, lesson_id)` unique constraint prevents duplicate XP from the same lesson.
  - `(user_id, date, category)` unique constraint prevents claiming the same daily mission twice.
- **User Isolation:** All user-specific database queries are strictly scoped to the authenticated user ID.
- **Secret Protection:** API keys and service credentials are exclusively managed in server environment variables and never exposed to the frontend bundle.
- **Safe Scientific Fallback:** If the external AI provider is unreachable or unconfigured, Aero falls back to grounded scientific heuristics referencing the actual queried air quality data without hallucinating.

---

## 🌐 Production Deployment

- **Backend (FastAPI):** Deployable to **Render**, **Fly.io**, or any Docker container runtime via `backend/Dockerfile` and `backend/render.yaml`.
- **Frontend (React SPA):** Deployable to **Vercel**, **Netlify**, or **Cloudflare Pages** with single-page app rewrites configured in `frontend/vercel.json`.

---

## 📄 License
MIT License. Built for the Hackathon Submission.
