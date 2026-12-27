# Production Deployment Guide

Target architecture:
- **Database**: Neon PostgreSQL
- **Backend API**: Render Web Service (Python / Gunicorn)
- **Frontend SPA**: Vercel

> **Status**: Configuration files (`render.yaml`, `backend/build.sh`, `frontend/vercel.json`) are prepared and locally validated. **Not yet deployed** — live deployment requires your own Neon, Render, and Vercel accounts and environment secrets.

## 1. Database — Neon PostgreSQL

1. Create a new project in [Neon](https://neon.tech/).
2. Copy the PostgreSQL connection string (`postgresql://USER:PASSWORD@HOST/DBNAME?sslmode=require`).

## 2. Backend — Render Web Service

You can deploy via the included Blueprint (`render.yaml`) or manually create a Python Web Service with Root Directory `backend`:

- **Build Command**: `./build.sh`
- **Start Command**: `gunicorn config.wsgi:application --bind 0.0.0.0:$PORT --workers 2 --timeout 60`
- **Health Check Path**: `/api/v1/health/`

Set these environment variables on Render:

| Variable | Value |
| --- | --- |
| `DJANGO_SETTINGS_MODULE` | `config.settings.production` |
| `DJANGO_SECRET_KEY` | Strong random string (Render can auto-generate) |
| `DATABASE_URL` | Your Neon PostgreSQL connection string |
| `DATABASE_SSL_REQUIRE` | `true` |
| `DJANGO_ALLOWED_HOSTS` | `your-api.onrender.com` (comma-separated if multiple) |
| `CORS_ALLOWED_ORIGINS` | `https://your-portfolio.vercel.app` |
| `CSRF_TRUSTED_ORIGINS` | `https://your-portfolio.vercel.app` |
| `SESSION_COOKIE_SAMESITE` | `None` (required for separate Vercel + Render origins) |
| `CSRF_COOKIE_SAMESITE` | `None` |
| `SECURE_SSL_REDIRECT` | `true` |

After the first deploy, open the Render Shell and initialize seed data + your single admin account:

```bash
python manage.py seed_portfolio
python manage.py create_portfolio_admin
```

### Persistent Media Storage Note

Render's free filesystem is ephemeral — uploaded profile photos, project images, and resume PDFs will reset on redeploy unless you either:
1. Mount a **Render Persistent Disk** and set `MEDIA_ROOT=/var/data/media`, **or**
2. Configure cloud object storage (e.g., Cloudinary or S3 via `django-storages`) and update `STORAGES["default"]` in `backend/config/settings/production.py`.

## 3. Frontend — Vercel

1. Import this GitHub repository into [Vercel](https://vercel.com/).
2. Set **Root Directory** to `frontend`.
3. Framework preset: **Vite** (`npm run build`, output directory `dist`).
4. Set environment variable:
   - `VITE_API_BASE_URL` = `https://your-api.onrender.com` (no trailing slash)
5. Deploy. `frontend/vercel.json` handles SPA client-side routing rewrites and security headers.

## 4. Post-Deployment Verification

- Visit `https://your-api.onrender.com/api/v1/health/` and confirm `{"status": "ok", "database": "ok"}`.
- Visit `https://your-portfolio.vercel.app` and verify public content loads from PostgreSQL.
- Sign in at `https://your-portfolio.vercel.app/admin/login`.
- Submit a test contact message and confirm it appears in `/admin/messages`.
- Upload and publish your real resume PDF and profile photo.
