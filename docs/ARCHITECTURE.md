# System Architecture

## Repository Layout

```text
my-portfolio/
├── backend/
│   ├── config/
│   │   ├── settings/
│   │   │   ├── base.py         # Shared settings, DRF, middleware, upload limits
│   │   │   ├── local.py        # Dev settings (PostgreSQL if DATABASE_URL set, else SQLite)
│   │   │   ├── production.py   # Strict HTTPS/PostgreSQL/cookie settings
│   │   │   └── test.py         # In-memory SQLite + fast hashing for pytest
│   │   ├── urls.py             # /api/v1/ router + /django-admin/
│   │   ├── wsgi.py
│   │   └── asgi.py
│   ├── apps/
│   │   ├── core/               # TimeStampedModel, IsPortfolioAdmin, file validators, health & dashboard
│   │   ├── accounts/           # Session + CSRF login/logout/me, create_portfolio_admin command
│   │   ├── portfolio/          # Profile, Skill, Education, Experience, Certification, Resume, SiteSettings
│   │   ├── projects/           # Project, ProjectTechnology, ProjectImage
│   │   └── contact/            # ContactMessage with honeypot & rate limiting
│   ├── tests/                  # pytest suite (41 tests)
│   ├── build.sh                # Render build script
│   ├── manage.py
│   ├── pytest.ini
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── e2e/                    # Playwright E2E tests
│   ├── src/
│   │   ├── assets/             # Replaceable profile SVG placeholder
│   │   ├── components/         # Navbar, Footer, Hero, ProjectCard, ConfirmDialog, Pagination, StateViews
│   │   ├── features/           # AuthContext, ToastContext
│   │   ├── hooks/              # useSeo
│   │   ├── layouts/            # PublicLayout, AdminLayout
│   │   ├── pages/
│   │   │   ├── public/         # Home, About, Projects, ProjectDetail, Contact
│   │   │   └── admin/          # Login + 10 CMS management pages
│   │   ├── routes/             # ProtectedRoute
│   │   ├── services/           # api.ts (CSRF + credentials), portfolioApi.ts
│   │   ├── styles/             # Tailwind v4 theme & base CSS
│   │   ├── tests/              # Vitest unit & integration tests
│   │   └── types/              # Shared TypeScript interfaces
│   ├── playwright.config.ts
│   ├── vercel.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── package.json
│   └── .env.example
├── docs/
├── render.yaml
├── .gitignore
└── README.md
```

## Request & Auth Flow

1. **Local Development**: Vite proxies `/api` and `/media` to `http://127.0.0.1:8000`, so the React SPA and Django API share the same origin. Session cookies (`HttpOnly`) and `csrftoken` work seamlessly without cross-site cookie issues.
2. **Production**: Vercel serves the static SPA and calls the Render API over HTTPS using `VITE_API_BASE_URL`. Django enables `CORS_ALLOW_CREDENTIALS = True`, `CSRF_TRUSTED_ORIGINS`, `SESSION_COOKIE_SECURE = True`, `CSRF_COOKIE_SECURE = True`, and `SameSite=None` when hosted on separate origins.
3. **Mutations**: Before any `POST`, `PUT`, `PATCH`, or `DELETE`, `frontend/src/services/api.ts` ensures a CSRF cookie exists (`GET /api/v1/auth/csrf/`) and sends `X-CSRFToken`.
4. **Access Control**: Public endpoints only return safe read-only data (`status='published'` for projects; `is_published=True` for resume). Every `/api/v1/admin/*` endpoint enforces `IsPortfolioAdmin` (`is_authenticated and is_active and is_staff and is_superuser`).
