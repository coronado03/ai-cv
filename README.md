# CV Reviewer

AI-powered resume tailoring web application. Upload your CV, paste a job description, and get an ATS-optimized resume back as a downloadable PDF.

## Tech Stack

- **Frontend:** Next.js 16, React 19, Tailwind CSS, TypeScript
- **Backend:** NestJS 11, TypeORM, PostgreSQL, TypeScript
- **AI:** OpenAI GPT-4o (Chat Completions API)
- **Auth:** JWT with Passport.js and bcrypt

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

## Project Structure

```
cv-reviewer/
├── backend/        NestJS API server
└── frontend/       Next.js client application
```
