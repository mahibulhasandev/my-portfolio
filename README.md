# Mahibul Hasan — Developer Portfolio & CMS

A full-stack, database-driven personal developer portfolio and single-administrator content management system (CMS) built with **Django**, **Django REST Framework**, **React 19**, **TypeScript**, **Vite**, **Tailwind CSS**, and **PostgreSQL**.

> **Status:** Complete local development implementation with prepared deployment configuration for **Neon PostgreSQL**, **Render**, and **Vercel** (not yet deployed to a live URL).

---

## Table of Contents

- [Project Overview](#project-overview)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [Project Folder Structure](#project-folder-structure)
- [System Requirements](#system-requirements)
- [Installation & Setup](#installation--setup)
  - [Clone Repository](#clone-repository)
  - [Optional: Start PostgreSQL with Docker](#optional-start-postgresql-with-docker)
  - [Backend Setup](#backend-setup)
  - [Frontend Setup](#frontend-setup)
- [Environment Variables](#environment-variables)
  - [Root `.env` (Optional Docker PostgreSQL)](#root-env-optional-docker-postgresql)
  - [Backend `backend/.env`](#backend-backendenv)
  - [Frontend `frontend/.env`](#frontend-frontendenv)
- [Django Admin Panel Access](#django-admin-panel-access)
- [API Overview](#api-overview)
- [Testing Instructions](#testing-instructions)
  - [Django System Check](#django-system-check)
  - [Backend Tests](#backend-tests)
  - [Frontend Tests & Type Check](#frontend-tests--type-check)
  - [End-to-End Tests (Optional)](#end-to-end-tests-optional)
- [Production Build](#production-build)
- [Deployment Guide](#deployment-guide)
- [Troubleshooting](#troubleshooting)
- [Security Notes](#security-notes)
- [Future Improvements](#future-improvements)
- [Author Information](#author-information)
- [License](#license)

---

## Project Overview

This repository provides a complete portfolio application designed for personal branding, job applications, and internship applications. It separates the backend REST API from the React single-page application (SPA):

- **Public Portfolio**: Responsive dark-navy web interface displaying profile details, skills, projects, education, experience/training, certifications, resume download (only when published), GitHub profile link, and a validated contact form.
- **Custom Admin Dashboard CMS (`/admin/login`)**: React-based single-administrator dashboard for managing every portfolio section, uploading images/PDF resumes, controlling draft vs. published projects, and handling contact messages.
- **Django Admin Panel (`/django-admin/`)**: Full native Django administration interface with all portfolio, project, and contact models registered (including singleton add-guards for `Profile` and `SiteSettings`).
- **Hybrid Local Database Setup**: Runs **PostgreSQL 16** inside Docker via [`compose.yaml`](compose.yaml) while Django (`backend/.venv`) and React/Vite (`frontend/`) run locally. If `DATABASE_URL` is omitted locally, `config.settings.local` automatically falls back to SQLite (`backend/db.sqlite3`).

---

## Key Features

### Public Portfolio

- **Routes**: `/`, `/about`, `/projects`, `/projects/:slug`, `/contact` (plus 404 page).
- **Modern Responsive UI**: Dark navy theme (`#070D19` / `#111B2E`) with blue accent (`#2563EB`), accessible contrast, focus indicators, skip-to-content link, and `prefers-reduced-motion` support.
- **Dynamic Sections**: Hero (with replaceable profile image placeholder), About Me, Technical Skills grouped by category, Featured Projects, Education, Experience & Training, Certifications, GitHub Profile, Contact CTA, and Footer.
- **Honest Data Handling**: Optional skill proficiency values (renders clean skill chips when unset rather than fake percentages), optional start/end dates with `period_label`, and conditional rendering of availability badge, resume download, and social/project links only when configured.
- **Search, Filter & Pagination**: Published project listing supports keyword search, technology filtering, and pagination.
- **UX States & SEO**: Loading, empty, and error states with retry support; dynamic page title and meta description updates via `useSeo`.

### Admin Dashboard CMS (React)

- **Routes**: `/admin/login`, `/admin/dashboard`, `/admin/profile`, `/admin/projects`, `/admin/skills`, `/admin/education`, `/admin/experience`, `/admin/certifications`, `/admin/resume`, `/admin/messages`, `/admin/settings`.
- **Content Management**: Full CRUD operations with search, filtering, pagination, form validation, toast notifications, and accessible native `<dialog>` confirmation modals.
- **Project Workflow**: Supports `draft` and `published` statuses, `is_featured` toggle, `display_order`, technology tags, cover image uploads, and multi-image project galleries.
- **Resume Management**: PDF upload with size and signature validation, publish/unpublish toggle (only one resume can be published at a time), and download link.
- **Contact Inbox**: Read/unread tracking, archive/unarchive, search, filtering, and deletion.

### Backend REST API

- Versioned endpoints under `/api/v1/` with session authentication, CSRF protection, pagination, filtering, search, and scoped rate limiting.
- Strict visibility separation: draft projects and unpublished resumes return `404` on public endpoints.
- Health check endpoint at `/api/v1/health/` verifying database connectivity.

---

## Technology Stack

### Backend

| Package | Version Requirement | Purpose |
| --- | --- | --- |
| Python | 3.12+ (3.12.8 pinned in `render.yaml`; developed on 3.14) | Runtime |
| Django | `>=5.2` (tested on 6.1.4) | Web framework, ORM, Admin |
| Django REST Framework | `>=3.15` | REST API layer |
| django-cors-headers | `>=4.6` | Cross-origin resource sharing |
| django-filter | `>=24.3` | Query filtering |
| dj-database-url | `>=2.3` | `DATABASE_URL` parsing |
| psycopg `[binary]` | `>=3.2` | PostgreSQL adapter |
| Pillow | `>=11.0` | Image upload validation |
| WhiteNoise | `>=6.8` | Static file serving |
| Gunicorn | `>=23.0` | Production WSGI server |
| python-dotenv | `>=1.0` | `.env` file loading |

### Frontend

| Package | Version | Purpose |
| --- | --- | --- |
| React / React DOM | `^19.1.0` | UI library |
| TypeScript | `^5.8.3` | Static typing |
| Vite | `^6.3.5` | Dev server, proxy, bundler |
| Tailwind CSS / `@tailwindcss/vite` | `^4.1.7` | Utility-first styling |
| React Router DOM | `^7.6.0` | Client-side routing |
| Lucide React | `^0.511.0` | UI icons |

### Database

| Environment | Database |
| --- | --- |
| Local development (Docker Compose) | PostgreSQL 16 (`postgres:16-alpine`) via `DATABASE_URL` |
| Local fallback (when `DATABASE_URL` is unset) | SQLite (`backend/db.sqlite3`) |
| Automated backend tests (`config.settings.test`) | Isolated in-memory SQLite |
| Production (prepared) | Managed PostgreSQL (Neon) over TLS |

### Development & Testing Tools

| Tool | Purpose |
| --- | --- |
| Docker & Docker Compose | Local PostgreSQL 16 container (`compose.yaml`) |
| `pytest` / `pytest-django` | Backend unit, serializer, API, auth, upload tests |
| `vitest`, `@testing-library/react`, `jsdom` | Frontend unit and integration tests |
| `@playwright/test` | End-to-end browser tests (Chromium) |

---

## Project Folder Structure

```text
my-portfolio/
├── backend/
│   ├── apps/
│   │   ├── accounts/          # Session + CSRF auth endpoints & create_portfolio_admin command
│   │   ├── contact/           # ContactMessage model, public submission, admin inbox, admin.py
│   │   ├── core/              # TimeStampedModel, IsPortfolioAdmin, validators, health & dashboard
│   │   ├── portfolio/         # Profile, Skill, Education, Experience, Certification, Resume, SiteSettings, seed_portfolio
│   │   └── projects/          # Project, ProjectTechnology, ProjectImage, admin.py
│   ├── config/
│   │   ├── settings/
│   │   │   ├── base.py        # Shared settings, DRF, middleware, upload limits
│   │   │   ├── local.py       # Development settings (PostgreSQL or SQLite fallback)
│   │   │   ├── production.py  # Strict HTTPS, PostgreSQL, cookie security settings
│   │   │   └── test.py        # In-memory SQLite & fast password hashing for pytest
│   │   ├── asgi.py
│   │   ├── urls.py            # /django-admin/ and /api/v1/ routes
│   │   └── wsgi.py
│   ├── tests/                 # pytest test suite (6 test modules)
│   ├── .env.example
│   ├── build.sh               # Render build script
│   ├── manage.py
│   ├── pytest.ini
│   └── requirements.txt
├── docs/
│   ├── ADMIN_GUIDE.md
│   ├── API.md
│   ├── ARCHITECTURE.md
│   ├── DEPLOYMENT.md
│   ├── DEVELOPMENT.md
│   └── DOCKER.md
├── frontend/
│   ├── e2e/
│   │   └── portfolio.spec.ts  # Playwright E2E tests
│   ├── public/
│   ├── src/
│   │   ├── assets/            # Replaceable profile SVG placeholder
│   │   ├── components/        # Navbar, Footer, Hero, ProjectCard, PortfolioSections, ConfirmDialog, Pagination, StateViews
│   │   ├── features/          # AuthContext, ToastContext
│   │   ├── hooks/             # useSeo
│   │   ├── layouts/           # PublicLayout, AdminLayout
│   │   ├── pages/
│   │   │   ├── public/        # Home, About, Projects, ProjectDetail, Contact
│   │   │   └── admin/         # Login + 10 CMS management pages
│   │   ├── routes/            # ProtectedRoute
│   │   ├── services/          # api.ts (CSRF + credentials), portfolioApi.ts
│   │   ├── styles/            # Tailwind v4 theme & base CSS
│   │   ├── tests/             # Vitest test suite (3 test modules)
│   │   ├── types/             # Shared TypeScript interfaces
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── vite-env.d.ts
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── playwright.config.ts
│   ├── tsconfig.json
│   ├── vercel.json            # Vercel SPA rewrite & security headers
│   └── vite.config.ts         # Dev server proxy (/api, /media) & Vitest config
├── .env.example               # Optional Docker PostgreSQL overrides
├── .gitignore
├── compose.yaml               # PostgreSQL 16-only Docker service
├── README.md
└── render.yaml                # Render Blueprint configuration
```

---

## System Requirements

- **Python**: `3.12+` (with `venv` and `pip`)
- **Node.js & npm**: `Node.js 20+` and `npm`
- **Git**: For cloning the repository
- **Docker & Docker Compose** *(optional, recommended)*: To run PostgreSQL 16 locally via [`compose.yaml`](compose.yaml). Without Docker, Django falls back to SQLite when `DATABASE_URL` is empty.
- **Chromium** *(optional)*: Required only if running Playwright E2E tests (`frontend/playwright.config.ts` points to `/usr/bin/chromium`).

---

## Installation & Setup

### Clone Repository

```bash
git clone https://github.com/mahibulhasandev/my-portfolio.git
cd my-portfolio
```

### Optional: Start PostgreSQL with Docker

If you want to develop against PostgreSQL 16 locally (matching production):

```bash
cp .env.example .env   # Optional: only needed to customize defaults
docker compose up -d
docker compose ps
```

This starts PostgreSQL 16 bound to `127.0.0.1:5432` with a persistent named volume (`postgres_data`). See [`docs/DOCKER.md`](docs/DOCKER.md) for backups, `psql` access, logs, and troubleshooting.

### Backend Setup

#### 1. Create and Activate a Python Virtual Environment

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
```

#### 2. Install Python Dependencies

```bash
pip install -r requirements.txt
```

#### 3. Configure Environment Variables

```bash
cp .env.example .env
```

Edit `backend/.env`:
- **To use Docker PostgreSQL**, set:
  ```env
  DATABASE_URL=postgresql://portfolio_user:portfolio_dev_password@127.0.0.1:5432/portfolio_db
  DATABASE_SSL_REQUIRE=false
  ```
- **To use SQLite locally instead**, leave `DATABASE_URL=` empty.

#### 4. Apply Database Migrations

```bash
python manage.py migrate
```

#### 5. Seed Initial Portfolio Data *(Optional)*

Populates editable initial records (`Profile`, `SiteSettings`, core `Skill` entries, and the initial `HMS Software Mechanics M10` project) idempotently without overwriting existing edits:

```bash
python manage.py seed_portfolio
```

#### 6. Create the Single Administrator Account (Superuser)

This project enforces a **single-administrator** model with no public registration and no hardcoded credentials:

```bash
python manage.py create_portfolio_admin
```

You will be prompted interactively for username, email, and a strong password (minimum 10 characters). To replace an existing administrator account, pass `--replace`.

#### 7. Run the Django Development Server

```bash
python manage.py runserver 127.0.0.1:8000
```

- API base URL: `http://127.0.0.1:8000/api/v1/`
- Health check: `http://127.0.0.1:8000/api/v1/health/`
- Django Admin: `http://127.0.0.1:8000/django-admin/`

### Frontend Setup

Open a second terminal from the repository root:

#### 1. Install npm Dependencies

```bash
cd frontend
npm install
```

#### 2. Configure Frontend Environment *(Optional for Default Ports)*

```bash
cp .env.example .env
```

For default local development (`Django` on `127.0.0.1:8000`, `Vite` on `localhost:5173`), leave `VITE_API_BASE_URL` empty so Vite proxies `/api` and `/media` to Django automatically.

#### 3. Run the Vite Development Server

```bash
npm run dev
```

- Public portfolio: `http://localhost:5173`
- React Admin CMS: `http://localhost:5173/admin/login`

---

## Environment Variables

> **Never commit `.env` files.** All `.env` files are excluded by [`.gitignore`](.gitignore). Only `.env.example` templates are tracked.

### Root `.env` (Optional Docker PostgreSQL)

Template: [`.env.example`](.env.example)

| Variable | Default / Example | Required | Description |
| --- | --- | --- | --- |
| `POSTGRES_DB` | `portfolio_db` | Optional | PostgreSQL database name created by Docker. |
| `POSTGRES_USER` | `portfolio_user` | Optional | PostgreSQL username created by Docker. |
| `POSTGRES_PASSWORD` | `portfolio_dev_password` | Optional | Local-only dev password placeholder. Change for any non-local use. |
| `POSTGRES_PORT` | `5432` | Optional | Host loopback port mapped to container port `5432`. |

### Backend `backend/.env`

Template: [`backend/.env.example`](backend/.env.example)

| Variable | Example / Default | Required | Description |
| --- | --- | --- | --- |
| `DJANGO_SETTINGS_MODULE` | `config.settings.local` | Dev/Prod | `config.settings.local` for dev, `config.settings.production` for prod. |
| `DJANGO_SECRET_KEY` | *(strong random string)* | **Production** | Django cryptographic secret key (dev has an insecure local fallback). |
| `DJANGO_DEBUG` | `true` | Dev | Debug mode flag. Production always enforces `DEBUG = False`. |
| `DJANGO_ALLOWED_HOSTS` | `localhost,127.0.0.1` | **Production** | Comma-separated allowed hostnames. |
| `DATABASE_URL` | `postgresql://USER:PASSWORD@HOST:5432/DBNAME` | **Production** | PostgreSQL connection URL. If omitted locally, SQLite is used. |
| `DATABASE_SSL_REQUIRE` | `true` (prod) / `false` (Docker local) | Optional | Enforces TLS connection to managed PostgreSQL (e.g., Neon). |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | **Production** | Comma-separated origins allowed for cross-origin API calls. |
| `CSRF_TRUSTED_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | **Production** | Comma-separated trusted origins for CSRF-protected mutations. |
| `SESSION_COOKIE_SAMESITE` | `Lax` (dev) / `None` (cross-site prod) | Optional | Set to `None` when frontend (Vercel) and backend (Render) use different domains. |
| `CSRF_COOKIE_SAMESITE` | `Lax` (dev) / `None` (cross-site prod) | Optional | Matches `SESSION_COOKIE_SAMESITE` for cross-origin SPA requests. |
| `SECURE_SSL_REDIRECT` | `true` (prod) | Optional | Redirects HTTP to HTTPS in `config.settings.production`. |
| `SECURE_HSTS_SECONDS` | `31536000` (prod) | Optional | HTTP Strict Transport Security header duration in seconds. |
| `CONTACT_THROTTLE_RATE` | `5/hour` | Optional | Rate limit for public contact form submissions. |
| `LOGIN_THROTTLE_RATE` | `10/hour` | Optional | Rate limit for admin login attempts. |
| `MEDIA_ROOT` | `backend/media` (default) | Optional | Override media upload path (e.g., mounted disk `/var/data/media`). |
| `PORTFOLIO_ADMIN_USERNAME` | *(unset)* | Optional | Non-interactive username for `create_portfolio_admin`. |
| `PORTFOLIO_ADMIN_EMAIL` | *(unset)* | Optional | Non-interactive email for `create_portfolio_admin`. |
| `PORTFOLIO_ADMIN_PASSWORD` | *(unset)* | Optional | Non-interactive password for `create_portfolio_admin`. |

### Frontend `frontend/.env`

Template: [`frontend/.env.example`](frontend/.env.example)

| Variable | Example / Default | Required | Description |
| --- | --- | --- | --- |
| `VITE_API_BASE_URL` | *(empty locally)* | **Production** | Leave empty in local dev to use Vite's proxy. In production, set to your backend origin (e.g., `https://your-api.onrender.com`, no trailing slash). |
| `VITE_PROXY_TARGET` | `http://127.0.0.1:8000` | Optional | Local Vite dev proxy target for `/api` and `/media`. Change to `http://127.0.0.1:8001` if running Django on port `8001`. |

---

## Django Admin Panel Access

There are two administrative interfaces sharing the same single superuser account created via `python manage.py create_portfolio_admin`:

1. **Django Admin Panel**: `http://127.0.0.1:8000/django-admin/`
   - Registered models: `Profile`, `SiteSettings`, `Skill`, `Education`, `Experience`, `Certification`, `Resume`, `Project` (with inline `ProjectTechnology` and `ProjectImage`), `ContactMessage`, `User`, and `Group`.
   - Singleton guards prevent creating duplicate `Profile` or `SiteSettings` records.
2. **Custom React Admin CMS**: `http://localhost:5173/admin/login`
   - Provides dashboard statistics, profile photo & PDF resume uploads, project draft/publish workflow, search/filter/pagination, and contact message inbox management.

For detailed CMS workflows, see [`docs/ADMIN_GUIDE.md`](docs/ADMIN_GUIDE.md).

---

## API Overview

Base URL prefix: `/api/v1/`

| Group | Method & Endpoint | Auth | Description |
| --- | --- | --- | --- |
| Health | `GET /health/` | Public | Checks API and database connectivity. |
| Auth | `GET /auth/csrf/` | Public | Sets `csrftoken` cookie for the SPA. |
| Auth | `POST /auth/login/` | Public (CSRF, rate-limited) | Admin session login (username or email). |
| Auth | `POST /auth/logout/` | Authenticated (CSRF) | Ends current session. |
| Auth | `GET /auth/me/` | Admin | Returns current administrator info. |
| Public | `GET /public/profile/` | Public | Singleton profile data. |
| Public | `GET /public/settings/` | Public | Site title, meta description, accent color, toggles. |
| Public | `GET /public/skills/` | Public | All skills (`category`, `is_featured`, `search` filters). |
| Public | `GET /public/education/` | Public | Education records. |
| Public | `GET /public/experience/` | Public | Experience & training (`experience_type` filter). |
| Public | `GET /public/certifications/` | Public | Certifications list. |
| Public | `GET /public/projects/` | Public | **Published** projects only (`featured`, `search`, `technology`, paginated). |
| Public | `GET /public/projects/<slug>/` | Public | **Published** project detail (`404` for drafts). |
| Public | `GET /public/resume/` | Public | Published resume metadata (`404` if none published). |
| Public | `GET /public/resume/download/` | Public | Downloads published resume PDF (`404` if none). |
| Contact | `POST /contact/messages/` | Public (rate-limited) | Saves message (`name`, `email`, `subject`, `message`, optional empty honeypot `website`). |
| Admin | `GET /admin/dashboard/` | Admin | Summary counts, active resume, recent messages. |
| Admin | `GET/PUT/PATCH /admin/profile/` | Admin (CSRF) | Update profile and upload `profile_image`. |
| Admin | `GET/PUT/PATCH /admin/settings/` | Admin (CSRF) | Update site settings. |
| Admin | `/admin/projects/` & `/admin/projects/<id>/images/` | Admin (CSRF) | Full project CRUD, tech tags, gallery images. |
| Admin | `/admin/skills/`, `/admin/education/`, `/admin/experience/`, `/admin/certifications/` | Admin (CSRF) | Full CRUD ViewSets with search/filtering/pagination. |
| Admin | `/admin/resume/` + `POST /<id>/publish/` + `POST /<id>/unpublish/` | Admin (CSRF) | Upload PDF resumes and toggle active resume. |
| Admin | `GET/PATCH/DELETE /admin/messages/` | Admin (CSRF) | Manage inbox (`is_read`, `is_archived`, delete). |

See [`docs/API.md`](docs/API.md) for full request/response details and query parameters.

---

## Testing Instructions

### Django System Check

```bash
cd backend
.venv/bin/python manage.py check
```

### Backend Tests

Uses `config.settings.test` (configured in `backend/pytest.ini`) with an isolated in-memory SQLite database:

```bash
cd backend
.venv/bin/pytest
```

Covers models, constraints, serializers, public APIs, draft/unpublished isolation, session/CSRF auth, admin permissions, `create_portfolio_admin` single-admin enforcement, contact validation/honeypot, and image/PDF upload validation.

### Frontend Tests & Type Check

```bash
cd frontend
npm run test:run
npm run typecheck
```

Covers component rendering, native confirmation dialog callbacks, mobile navbar toggle, contact form validation & submission, protected route redirects, invalid login error handling, CSRF headers, and safe URL validation.

### End-to-End Tests (Optional)

With both servers running against an isolated test database and temporary admin credentials (requires `/usr/bin/chromium`):

```bash
cd frontend
E2E_ADMIN_USERNAME="<admin>" E2E_ADMIN_PASSWORD="<password>" npm run test:e2e
```

---

## Production Build

### Frontend Build

```bash
cd frontend
npm run build
```

This runs `tsc -b && vite build` and outputs the static bundle to `frontend/dist/`. You can preview it locally with:

```bash
npm run preview
```

### Backend Static Collection & Deploy Check

```bash
cd backend
.venv/bin/python manage.py collectstatic --noinput
DJANGO_SETTINGS_MODULE=config.settings.production \
  DJANGO_SECRET_KEY="<strong-random-key>" \
  DJANGO_ALLOWED_HOSTS="your-api.example.com" \
  DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DBNAME?sslmode=require" \
  CORS_ALLOWED_ORIGINS="https://your-portfolio.example.com" \
  CSRF_TRUSTED_ORIGINS="https://your-portfolio.example.com" \
  .venv/bin/python manage.py check --deploy
```

---

## Deployment Guide

Deployment configurations are prepared for:

- **Database**: Neon PostgreSQL
- **Backend**: Render Web Service ([`render.yaml`](render.yaml) and [`backend/build.sh`](backend/build.sh))
- **Frontend**: Vercel ([`frontend/vercel.json`](frontend/vercel.json) with SPA rewrites and security headers)

> **Note:** No production instance is currently deployed. Follow [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) for step-by-step setup, environment variables, cross-origin cookie settings (`SameSite=None`), and persistent media storage options (Render Persistent Disk or cloud object storage such as Cloudinary/S3).

---

## Troubleshooting

- **`Error: That port is already in use.` (port `8000` or `5173`)**:
  - Stop any existing local `runserver` / `vite` process or stale container using the port.
  - If running Django on a custom port (e.g., `8001`), set `VITE_PROXY_TARGET=http://127.0.0.1:8001` in `frontend/.env` and restart Vite.
- **PostgreSQL port `5432` already in use**:
  - Stop any local host PostgreSQL service, or set `POSTGRES_PORT=5433` in root `.env` and update the port in `backend/.env` `DATABASE_URL`.
- **Django is using SQLite instead of Docker PostgreSQL**:
  - Confirm `backend/.env` exists and defines `DATABASE_URL` with `DATABASE_SSL_REQUIRE=false`, and restart `manage.py runserver`.
- **CSRF or CORS errors**:
  - Verify `CORS_ALLOWED_ORIGINS` and `CSRF_TRUSTED_ORIGINS` in `backend/.env` include the exact browser origin (e.g., `http://localhost:5173`).
- **`GET /api/v1/public/resume/` returns `404`**:
  - Expected until a PDF resume is uploaded and published through `/admin/resume` or `/django-admin/`.
- **Benign `UserWarning: No directory at: .../backend/staticfiles/` during pytest**:
  - Normal when `collectstatic` has not been run locally; does not affect tests.
- **Uploaded media resets on redeploy (Render)**:
  - Render's default filesystem is ephemeral. Configure a persistent disk (`MEDIA_ROOT`) or cloud object storage before relying on uploads in production.

---

## Security Notes

- **Single Administrator**: Public admin registration does not exist. All `/api/v1/admin/*` routes enforce `IsPortfolioAdmin` (`is_authenticated`, `is_active`, `is_staff`, `is_superuser`).
- **Passwords & Auth**: Uses Django's password hashing and validators (`min_length=10`). Sessions use `HttpOnly` cookies with CSRF protection (`X-CSRFToken`) on every mutation.
- **Upload Validation**: Maximum 5 MB per file. Images are allowlisted (`.jpg`, `.jpeg`, `.png`, `.webp`) and verified via Pillow. Resumes must be `.pdf` with a valid `%PDF-` header and are served with `X-Content-Type-Options: nosniff`.
- **Spam & Abuse Protection**: Contact submissions validate input lengths, enforce a honeypot `website` field, and apply DRF `ScopedRateThrottle` (`contact`: `5/hour`, `login`: `10/hour`).
- **Production Hardening**: `config.settings.production` requires `DJANGO_SECRET_KEY`, `DJANGO_ALLOWED_HOSTS`, and `DATABASE_URL`, forces `DEBUG = False`, enables HTTPS redirects, HSTS (`31536000s`), `Secure` cookies, `X_FRAME_OPTIONS = "DENY"`, `SECURE_CONTENT_TYPE_NOSNIFF`, and strict referrer policy.
- **Secrets Hygiene**: `.env` files, `db.sqlite3`, media uploads, virtual environments, and build artifacts are excluded via [`.gitignore`](.gitignore).

---

## Future Improvements

- Configure cloud object storage (e.g., Cloudinary or S3 via `django-storages`) for persistent media uploads across deployments.
- Add GitHub Actions CI workflow to run `pytest`, `vitest`, `typecheck`, and `vite build` on pull requests.
- Add a `LICENSE` file specifying the chosen open-source license.
- Consider adding dedicated `career_objective` and `overall_skill_level` model fields if structured separate editing is desired beyond `Profile.about_me`.

---

## Author Information

- **Name**: Mahibul Hasan
- **Role**: Junior Python/Django Developer
- **Location**: Bangladesh
- **Email**: [mahibulhasandev@gmail.com](mailto:mahibulhasandev@gmail.com)
- **GitHub**: [github.com/mahibulhasandev](https://github.com/mahibulhasandev)
- **LinkedIn**: [linkedin.com/in/mahibulhasandev](https://www.linkedin.com/in/mahibulhasandev/)

---

## License

No `LICENSE` file is currently included in this repository. All rights reserved by the author unless a license is added later.
