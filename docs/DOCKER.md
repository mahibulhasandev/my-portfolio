# Docker Setup Guide (PostgreSQL Only)

This project uses a **hybrid local development setup**:

- **Docker**: Runs **PostgreSQL 16 only** (`db` service with persistent named volume `postgres_data`).
- **Backend**: Django + Django REST Framework runs locally using `backend/.venv`.
- **Frontend**: React + TypeScript + Vite runs locally using Node.js / npm.

> Your existing local SQLite database (`backend/db.sqlite3`) and uploaded media (`backend/media/`) are never modified or deleted by Docker.

## Prerequisites (Arch Linux / Linux)

Install Docker Engine and Docker Compose plugin:

```bash
sudo pacman -S docker docker-compose
sudo systemctl enable --now docker
sudo usermod -aG docker $USER   # Log out and back in once after adding your user
```

Verify installation:

```bash
docker --version
docker compose version
```

## First-Time Setup

### 1. Start PostgreSQL in Docker

Optionally copy `.env.example` to `.env` to customize database credentials or port (`.env` is gitignored — never commit it):

```bash
cp .env.example .env
```

Start PostgreSQL in the background:

```bash
docker compose up -d
```

Check health status:

```bash
docker compose ps
```

PostgreSQL is bound only to loopback: `127.0.0.1:5432` (or `POSTGRES_PORT` from `.env`).

### 2. Configure Django (`backend/.env`)

Copy `backend/.env.example` to `backend/.env` (if not already present) and point `DATABASE_URL` to the Docker PostgreSQL container:

```env
DATABASE_URL=postgresql://portfolio_user:portfolio_dev_password@127.0.0.1:5432/portfolio_db
DATABASE_SSL_REQUIRE=false
```

### 3. Run Migrations, Seed Data, and Create Admin

```bash
cd backend
source .venv/bin/activate
python manage.py migrate
python manage.py seed_portfolio
python manage.py create_portfolio_admin
python manage.py runserver 127.0.0.1:8000
```

### 4. Start Frontend Locally

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Access:
- Frontend: `http://localhost:5173`
- Backend API: `http://127.0.0.1:8000/api/v1/`
- Health check: `http://127.0.0.1:8000/api/v1/health/`
- Admin CMS login: `http://localhost:5173/admin/login`

## Stop PostgreSQL & View Logs

Stop PostgreSQL **without deleting your database volume**:

```bash
docker compose down
```

> **Warning:** Never run `docker compose down -v` unless you intentionally want to permanently erase the `postgres_data` volume.

Follow database logs:

```bash
docker compose logs -f db
```

## PostgreSQL Shell, Backup & Restore

### Interactive `psql` shell

```bash
docker compose exec db psql -U "${POSTGRES_USER:-portfolio_user}" -d "${POSTGRES_DB:-portfolio_db}"
```

### Backup

```bash
docker compose exec -T db pg_dump -U "${POSTGRES_USER:-portfolio_user}" "${POSTGRES_DB:-portfolio_db}" > backup_$(date +%Y%m%d_%H%M%S).sql
```

### Restore

```bash
cat backup_YYYYMMDD_HHMMSS.sql | docker compose exec -T db psql -U "${POSTGRES_USER:-portfolio_user}" -d "${POSTGRES_DB:-portfolio_db}"
```

## Troubleshooting

- **Port `5432` already in use**: Stop any local host PostgreSQL service, or set `POSTGRES_PORT=5433` in root `.env` and update the port in `backend/.env` `DATABASE_URL`.
- **Permission denied on `/var/run/docker.sock`**: Add your user to the `docker` group (`sudo usermod -aG docker $USER`) and restart your session, or verify the daemon is running (`sudo systemctl start docker`).
- **Credentials changed after first start**: `POSTGRES_USER` and `POSTGRES_PASSWORD` only apply when initializing a fresh `postgres_data` volume.
- **SQLite fallback**: If `DATABASE_URL` is left empty in `backend/.env`, `config.settings.local` automatically falls back to `backend/db.sqlite3`.
