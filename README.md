# NZ Visa-Aware Job Board

A research-grade capstone platform that structures visa eligibility as a typed enum, measurably reducing ineligible job applications by international candidates in New Zealand.

**Owner:** Junbin Xu (Ben) — MSE907 Capstone, Yoobee College, 2026  
**Research deadline:** July 2026

---

## Research Purpose

Three literature gaps drive this build:

| Gap | Source | This Platform |
|-----|--------|---------------|
| No NZ platform has structured visa fields | Aigner et al. 2022, Campion et al. 2021 | Typed `VisaEligibility` enum on every listing |
| No UX research on cognitive load for NZ international job-seekers | He et al. 2025, Dumont 2024 | VisaBadge + ApplyGate components |
| Visa eligibility exists only as unstructured prose in NZ job listings | Tran et al. 2023 | Server-enforced eligibility matrix |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite 5 + TypeScript |
| Styling | Tailwind CSS v3 |
| HTTP client | Axios |
| Backend | Node.js 20 + Express + TypeScript |
| Validation | Zod |
| ODM | Mongoose |
| Database | MongoDB 7 (Docker for dev) |
| Auth | JWT + bcrypt |
| Testing | Jest + Supertest |
| CI | GitHub Actions |
| Containerisation | Docker Compose + multi-stage Dockerfile |

---

## Core Concept: The Visa Eligibility Matrix

The eligibility check is the single most important piece of logic. It lives entirely in `server/src/services/eligibility.service.ts` and has 100% branch coverage.

```
                 NZ_CITIZEN_PR  WORK_VISA  SPONSORSHIP  OPEN
CITIZEN                ✅           ✅          ✅        ✅
PERMANENT_RESIDENT     ✅           ✅          ✅        ✅
WORK_VISA_OPEN         ❌           ✅          ✅        ✅
WORK_VISA_EMPLOYER     ❌           ❌          ✅        ✅
STUDENT_VISA           ❌           ❌          ❌        ✅
VISITOR_VISA           ❌           ❌          ❌        ✅
```

An ineligible application returns `403` — the application is never saved to the database.

---

## Project Structure

```
nz-job-board/
├── client/                  # React SPA
│   └── src/
│       ├── api/             # Axios instances + typed API calls
│       ├── components/      # VisaBadge, JobCard, ApplyGate, Navbar
│       ├── context/         # AuthContext
│       ├── hooks/           # useDebounce
│       ├── pages/           # Route-level views (candidate + employer)
│       └── types/           # Shared TypeScript interfaces
├── server/                  # Express API
│   └── src/
│       ├── controllers/     # Request handlers
│       ├── middleware/      # auth, error handler, validate
│       ├── models/          # Mongoose schemas
│       ├── routes/          # auth, jobs, applications, profiles, search
│       ├── services/        # Business logic (eligibility lives here)
│       └── validators/      # Zod schemas
├── docs/                    # Build prompts and how-to guides
├── docker-compose.yml
└── CLAUDE.md
```

---

## Getting Started

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- Node.js 20 LTS (for local dev without Docker)

### Run with Docker

```bash
# Copy and configure environment files
cp server/.env.example server/.env   # update JWT_SECRET
cp client/.env.example client/.env   # default is fine for local dev

# Start the full stack
docker compose up
```

| Service | URL |
|---------|-----|
| React frontend | http://localhost:5173 |
| Express API | http://localhost:5000/api/v1 |
| MongoDB | mongodb://localhost:27017 |

### Run locally (without Docker)

```bash
# Server
cd server
npm install
npm run dev

# Client (separate terminal)
cd client
npm install
npm run dev
```

---

## Environment Variables

**`server/.env`**
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/nz-job-board
JWT_SECRET=<random 64-char hex>
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

**`client/.env`**
```
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

---

## API Overview

All routes are prefixed `/api/v1/`. Responses use the envelope:
```json
{ "success": true, "data": { ... } }
{ "success": false, "error": "message" }
```

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/auth/register` | — | Register employer or candidate |
| POST | `/auth/login` | — | Login, receive JWT |
| GET | `/jobs` | — | List jobs (visa filter auto-injected for candidates) |
| POST | `/jobs` | Employer | Create a job listing |
| GET | `/jobs/:id` | — | Get a single job |
| PUT | `/jobs/:id` | Employer | Update a job listing |
| DELETE | `/jobs/:id` | Employer | Delete a job listing |
| POST | `/applications` | Candidate | Apply to a job (403 if ineligible) |
| GET | `/applications/my` | Candidate | My applications |
| GET | `/applications/job/:jobId` | Employer | Applications for a job |
| GET | `/profiles/me` | Candidate | My profile |
| PUT | `/profiles/me` | Candidate | Update visa status + profile |
| GET | `/search/jobs` | — | Full-text + visa-filtered job search |

---

## Running Tests & Evaluation Commands

```bash
# Unit / integration tests with coverage
cd server && npm test

# Linting and type-checking
cd server && npm run lint && npx tsc --noEmit
cd client && npx eslint src --ext .ts,.tsx && npx tsc --noEmit

# Load test the visa-aware search endpoint (requires the API running and ≥100 seeded jobs)
k6 run server/k6/search.load.test.js

# Lighthouse audit of the job search page (requires a production client build being served)
cd client && npm run build && npx serve dist -p 5173
npx lighthouse http://localhost:5173/jobs --output json --output-path lighthouse.json
```

Coverage targets: ≥ 70% lines and branches globally; **100% branch coverage** on `eligibility.service.ts`.
Performance targets: k6 `p(95) < 300ms` at 50 VUs with `< 1%` failure rate; Lighthouse performance,
accessibility and best-practices scores all ≥ 0.80.

---

## CI

GitHub Actions runs on every push to `main`:

1. ESLint
2. Jest with coverage enforcement
3. TypeScript compile check (`tsc --noEmit`)
4. Docker production image build

---

## Build Prompts

The `docs/` folder contains the step-by-step Claude Code prompts used to build each feature:

| File | Feature |
|------|---------|
| `docs/00_scaffold.md` | Monorepo, Docker, CI, health endpoint |
| `docs/01_auth.md` | Register, login, JWT middleware |
| `docs/02_jobs.md` | Job CRUD + eligibility service |
| `docs/03_applications.md` | Application flow + apply gate |
| `docs/04_search.md` | Visa-aware job search |
| `docs/05_frontend.md` | React SPA |
| `docs/06_hardening.md` | Tests, linting, coverage |
| `docs/HOW_TO_USE.md` | Guide for running prompts with Claude Code |
