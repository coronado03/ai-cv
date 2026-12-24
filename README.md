# CV Reviewer

AI-powered resume tailoring web application. Upload your CV, paste a job description, and get an ATS-optimized resume back as a downloadable PDF.

> Built as part of Sebastian's thesis project.

## Tech Stack

- **Frontend:** Next.js 16, React 19, Tailwind CSS, TypeScript
- **Backend:** NestJS 11, TypeORM, PostgreSQL, TypeScript
- **AI:** OpenAI GPT-4o (Chat Completions API)
- **Auth:** JWT with Passport.js and bcrypt, session held in an httpOnly cookie (see [Auth model](#auth-model))

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL
- OpenAI API key

### Database

```bash
sudo -u postgres psql

CREATE DATABASE aicv;
CREATE USER postgres WITH ENCRYPTED PASSWORD 'postgres';
GRANT ALL PRIVILEGES ON DATABASE aicv TO postgres;
\q
```

TypeORM will auto-create tables on first run (`synchronize: true` in dev).

### Backend

```bash
cd backend
cp .env.example .env   # fill in your credentials
npm install
npm run start:dev
```

### Frontend

```bash
cd frontend
cp .env.example .env   # adjust BACKEND_URL if the backend isn't on localhost:3001
npm install
npm run dev
```

The frontend runs on `http://localhost:3000` and the backend API on `http://localhost:3001`.

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description |
|----------|-------------|
| `PORT` | Server port (default: 3001) |
| `DB_HOST` | PostgreSQL host |
| `DB_PORT` | PostgreSQL port |
| `DB_USER` | Database user |
| `DB_PASSWORD` | Database password |
| `DB_NAME` | Database name |
| `JWT_SECRET` | Secret for signing JWTs |
| `JWT_EXPIRES_IN` | Token expiry (e.g. `7d`) |
| `OPENAI_API_KEY` | Your OpenAI API key |
| `OPENAI_MODEL` | Model to use (default: `gpt-4o`) |

### Frontend (`frontend/.env`)

| Variable | Description |
|----------|-------------|
| `BACKEND_URL` | Base URL of the NestJS API (default: `http://localhost:3001`) |

## Testing

```bash
cd backend && npm run test:e2e   # e2e tests against a real Postgres instance
cd frontend && npm test          # jest tests for the auth proxy routes and proxy.ts
```

## Auth model

NestJS signs JWTs and verifies `Authorization: Bearer <token>` exactly as a standard
Passport/JWT setup would — nothing there is custom. The browser never sees that token,
though: Next.js Route Handlers under `frontend/src/app/api/**` sit between the browser
and the backend, and are the only thing that talks to NestJS directly.

- `POST /api/auth/login` and `/api/auth/register` call NestJS, then strip the JWT out
  of the response body and set it as an `httpOnly`, `SameSite=Lax` cookie
  (`session_token`) instead — client-side JS can never read it, which closes off the
  classic "XSS steals the token from localStorage" attack.
- Every other `/api/**` route reads that cookie server-side and re-attaches it as a
  `Bearer` header when calling NestJS.
- `frontend/src/proxy.ts` (Next.js 16 renamed `middleware.ts` to `proxy.ts`) redirects
  unauthenticated requests to `/login` before protected pages even render.
- CSRF is mitigated by `SameSite=Lax` alone (no CSRF token) — a deliberate scope
  decision for this single-origin deployment, documented further in the thesis write-up.

## Project Structure

```
cv-reviewer/
├── backend/        NestJS API server
└── frontend/       Next.js client application
```
