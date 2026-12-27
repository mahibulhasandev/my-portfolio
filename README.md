# Mahibul Hasan — Python Django Developer Portfolio

A full-stack, database-driven personal developer portfolio and single-administrator CMS built with **React**, **TypeScript**, **Vite**, **Tailwind CSS**, **Python**, **Django**, **Django REST Framework**, and **PostgreSQL** (with SQLite fallback for local development).

## Highlights

- **Public Portfolio** (`/`, `/about`, `/projects`, `/projects/:slug`, `/contact`): Dark navy modern design with blue accent (`#2563EB`), split hero with replaceable profile photo, skills grouped by category, featured projects, education, experience & training, certifications, GitHub section, resume download (only when published), contact form with honeypot and rate limiting, loading/empty/error states, and SEO metadata.
- **Single-Admin CMS Dashboard** (`/admin/login`, `/admin/dashboard`, `/admin/profile`, `/admin/projects`, `/admin/skills`, `/admin/education`, `/admin/experience`, `/admin/certifications`, `/admin/resume`, `/admin/messages`, `/admin/settings`): Full CRUD, search, filters, pagination, image & PDF uploads, draft/published/featured/order workflow for projects, and message inbox management.
- **Security**: Single superuser administrator created via CLI command (no public registration, no hardcoded credentials), Django password hashing, session authentication with CSRF protection, backend-enforced admin permissions, validated uploads (Pillow + PDF magic-byte check, 5 MB cap), contact and login rate limiting, CORS & CSRF origin restrictions.

## Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, TypeScript, Vite 6, Tailwind CSS v4, React Router 7, Lucide Icons |
| Backend | Python 3.14 (3.12+ compatible in production), Django 6.1, Django REST Framework, django-filter, django-cors-headers, WhiteNoise, Gunicorn |
| Database | PostgreSQL (production / Neon via `DATABASE_URL`), SQLite fallback for local development |
| Testing | pytest, pytest-django, Vitest, Testing Library, Playwright (Chromium) |

## Quick Start (Hybrid: Docker PostgreSQL + Local App)

Run PostgreSQL 16 in Docker, then run Django (`backend/.venv`) and React/Vite (`frontend/`) locally:

```bash
docker compose up -d
```

Set `DATABASE_URL` in `backend/.env`:

```env
DATABASE_URL=postgresql://portfolio_user:portfolio_dev_password@127.0.0.1:5432/portfolio_db
DATABASE_SSL_REQUIRE=false
```

Then run the backend and frontend locally as shown below. See [docs/DOCKER.md](docs/DOCKER.md) for backups, `psql`, logs, and troubleshooting.

## Quick Start (Local Development)

### 1. Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env

python manage.py migrate
python manage.py seed_portfolio
python manage.py create_portfolio_admin
python manage.py runserver 127.0.0.1:8000
```

### 2. Frontend

In a second terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173` for the public portfolio and `http://localhost:5173/admin/login` for the Admin CMS.

## Running Tests

```bash
# Backend tests (pytest)
cd backend && .venv/bin/pytest

# Frontend unit & integration tests (Vitest)
cd frontend && npm run test:run

# Frontend typecheck & production build
cd frontend && npm run typecheck && npm run build
```

For end-to-end Playwright testing, see [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).

## Documentation

- [Architecture Overview](docs/ARCHITECTURE.md)
- [Docker Setup Guide](docs/DOCKER.md)
- [Local Development & Testing Guide](docs/DEVELOPMENT.md)
- [REST API Reference](docs/API.md)
- [Admin CMS Guide](docs/ADMIN_GUIDE.md)
- [Production Deployment Guide (Neon + Render + Vercel)](docs/DEPLOYMENT.md)
