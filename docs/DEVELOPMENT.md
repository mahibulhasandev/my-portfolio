# Development & Testing Guide

## Prerequisites

- Python 3.12+ (developed and verified on Python 3.14.10)
- Node.js 20+ and npm (verified on Node.js v26.15.1 / npm 12.2.3)
- Optional locally: PostgreSQL 15+ (if not running, `config.settings.local` automatically falls back to `backend/db.sqlite3`)
- Optional for E2E tests: Chromium (`/usr/bin/chromium`)

## Backend Setup

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

To use local PostgreSQL instead of SQLite, set `DATABASE_URL` in `backend/.env`:

```env
DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/portfolio_db
DATABASE_SSL_REQUIRE=false
```

Apply migrations and seed initial portfolio data:

```bash
python manage.py migrate
python manage.py seed_portfolio
```

Create the single administrator account (interactive prompt — password is never stored in code):

```bash
python manage.py create_portfolio_admin
```

Start the API server:

```bash
python manage.py runserver 127.0.0.1:8000
```

## Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Leave `VITE_API_BASE_URL` empty in local `.env` so Vite proxies `/api` and `/media` to `http://127.0.0.1:8000`.

## Testing Commands

### Backend (`pytest`)

```bash
cd backend
.venv/bin/pytest
```

Covers models, constraints, serializers, public APIs, draft/unpublished isolation, session/CSRF auth, admin permissions, single-admin CLI enforcement, contact validation & honeypot, and image/PDF upload validation.

### Frontend (`Vitest`)

```bash
cd frontend
npm run test:run
```

Covers component rendering, native confirmation dialogs, navbar toggle, contact form validation & submission, protected route redirects, invalid login feedback, CSRF headers, and safe URL validation.

### Type Check & Production Build

```bash
cd frontend
npm run typecheck
npm run build
```

### End-to-End (`Playwright`)

Start both servers (ideally using an isolated temp database and temporary admin credentials), then run:

```bash
cd frontend
E2E_ADMIN_USERNAME="<admin>" E2E_ADMIN_PASSWORD="<password>" npx playwright test
```

`frontend/playwright.config.ts` is configured to use `/usr/bin/chromium` headless with `--no-sandbox`.
