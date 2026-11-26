# Digital Gram Panchayat – Smart Village Governance & Citizen Services Portal

Final-year CSE project. **Academic demo: workflows are simulated; no real certificates are issued, and all schemes, figures, contacts and coordinates are sample data.**

## 1. Introduction & 2. Problem statement
Rural citizens often travel to the Panchayat office for simple services and have little visibility into complaints or village spending. This portal digitises those flows in a simple, multilingual interface.

## 3. Objectives
Online applications with tracking; complaint reporting with photos; scheme information; transparent project and fund views; admin tooling; role-based security.

## 4. Features
Citizen: register/login, profile, certificate applications (+ID tracking), complaints with photo, schemes, notices, projects, fund charts, map, emergency contacts, AI assistant, feedback, notifications.
Admin: dashboard stats and charts from the database, review/approve/reject/request-correction, complaint status + remarks, CRUD for schemes/notices/projects/map locations, feedback, CSV report.
Super admin: Panchayats, administrators, user enable/disable and role change, platform stats.
UI languages: English, Hindi, Odia (`frontend/src/translations/index.js`).

## 5. Stack
React 18 + Vite + React Router + Axios + Chart.js + Leaflet · FastAPI + SQLAlchemy 2 · PostgreSQL · JWT + bcrypt · Gemini API.

## 6. Architecture
Browser (React) → `/api` (Vite proxy in dev) → FastAPI routers → SQLAlchemy → PostgreSQL. Uploads are stored in `backend/uploads` and served at `/uploads`. Gemini is called only from the backend.

## 7. Folder structure
`frontend/` (src: components, pages, layouts, context, hooks, services, translations, styles) · `backend/app/` (core, database, models, schemas, routers, services, middleware, seed.py) · `backend/tests/` · `database/` · `docs/`

## 8. Database setup
```
psql -U postgres -c "CREATE DATABASE digital_gram_panchayat;"
```
Tables are created automatically on first backend start or by the seed script.

## 9. Backend
```
cd backend
python -m venv .venv && source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env                                   # edit DATABASE_URL and SECRET_KEY
python -m app.seed                                     # creates tables + demo data
uvicorn app.main:app --reload --port 8000
```
Swagger UI: http://localhost:8000/docs

## 10. Frontend
```
cd frontend
npm install
npm run dev        # http://localhost:5173
```

## 11. Environment variables (`backend/.env`)
`DATABASE_URL`, `SECRET_KEY` (use a long random value), `ACCESS_TOKEN_MINUTES`, `CORS_ORIGINS`, `GEMINI_API_KEY` (optional), `GEMINI_MODEL`, `MAX_UPLOAD_MB`.
Only the AI assistant needs an API key (Google AI Studio). Without it the assistant shows a friendly message and everything else works. Map tiles need internet access.

## 12. Run
Start PostgreSQL → backend (port 8000) → frontend (port 5173) → open http://localhost:5173.

## 13. Demo logins (password for all: `Demo@1234`)
| Role | Email |
|---|---|
| Super admin | super@demo.local |
| Panchayat admin | admin@demo.local |
| Citizen | citizen@demo.local |

Change or delete these before any real deployment.

## 14. API
See `docs/api_documentation.md` and `/docs`.

## 15. Tests
`cd backend && pytest` runs API tests against a temporary SQLite database (registration, login, role checks, application and complaint workflows, upload validation, admin CRUD, super-admin).

## 16. Future scope
Email/SMS notifications, PDF certificate templates, e-sign, payment of local taxes, offline-first PWA, audit log UI, more languages, project photo uploads.

## Known limitations
Project photos and notice attachments are entered as links (complaint photos and application documents are uploaded). Emergency contacts are configured in `backend/app/core/config.py`. Admin accounts are scoped to their own Panchayat.
