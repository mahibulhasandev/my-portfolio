# REST API Reference

Base prefix: `/api/v1/`

All responses are JSON unless noted otherwise (resume PDF download). List endpoints with pagination return:

```json
{
  "count": 1,
  "next": null,
  "previous": null,
  "results": []
}
```

## Health Check

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/health/` | Public | Returns `{"status": "ok", "database": "ok"}` when DB is reachable. |

## Authentication (Session + CSRF)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/auth/csrf/` | Public | Sets `csrftoken` cookie for the SPA. |
| `POST` | `/api/v1/auth/login/` | Public (CSRF, rate-limited `10/hour`) | Authenticates `{username, password}` (username or email). Requires `is_staff` and `is_superuser`. |
| `POST` | `/api/v1/auth/logout/` | Authenticated (CSRF) | Ends the active session. |
| `GET` | `/api/v1/auth/me/` | Admin | Returns current admin user info. |

## Public Endpoints

| Method | Endpoint | Query Params | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/public/profile/` | — | Returns singleton profile. |
| `GET` | `/api/v1/public/settings/` | — | Returns site settings (title, description, accent color, toggles). |
| `GET` | `/api/v1/public/skills/` | `category`, `is_featured`, `search` | Lists skills (unpaginated). |
| `GET` | `/api/v1/public/education/` | — | Lists education records (unpaginated). |
| `GET` | `/api/v1/public/experience/` | `experience_type` | Lists experience & training entries (unpaginated). |
| `GET` | `/api/v1/public/certifications/` | — | Lists certifications (unpaginated). |
| `GET` | `/api/v1/public/projects/` | `featured`, `search`, `technology`, `page`, `page_size` | Lists **published** projects only. |
| `GET` | `/api/v1/public/projects/<slug>/` | — | Returns **published** project detail (`404` for drafts). |
| `GET` | `/api/v1/public/resume/` | — | Returns metadata of the published resume (`404` if none published). |
| `GET` | `/api/v1/public/resume/download/` | — | Downloads the published resume PDF as an attachment (`404` if none). |
| `POST` | `/api/v1/contact/messages/` | — | Submits `{name, email, subject, message, website?}`. Honeypot `website` must be empty. Rate-limited `5/hour`. |

## Admin Endpoints (Require `IsPortfolioAdmin` + CSRF on mutations)

| Resource | Endpoints | Notes |
| --- | --- | --- |
| Dashboard | `GET /api/v1/admin/dashboard/` | Summary stats, active resume, recent 5 non-archived messages. |
| Profile | `GET/PUT/PATCH /api/v1/admin/profile/` | Supports multipart `profile_image` (JPG/PNG/WebP, max 5 MB). |
| Projects | `GET/POST /api/v1/admin/projects/`, `GET/PATCH/PUT/DELETE /api/v1/admin/projects/<id>/` | Filter by `status`, `is_featured`; search; accepts `technology_names` list or JSON string. |
| Project Gallery | `GET/POST /api/v1/admin/projects/<project_id>/images/`, `DELETE /api/v1/admin/projects/<project_id>/images/<image_id>/` | Multipart image upload (max 5 MB). |
| Skills | `/api/v1/admin/skills/` (`ModelViewSet`) | Filter by `category`, `is_featured`; search by `name`. |
| Education | `/api/v1/admin/education/` (`ModelViewSet`) | Search by institution, degree, field. |
| Experience | `/api/v1/admin/experience/` (`ModelViewSet`) | Filter by `experience_type`, `is_current`; search. |
| Certifications | `/api/v1/admin/certifications/` (`ModelViewSet`) | Search by name, issuer, credential ID. |
| Resume | `/api/v1/admin/resume/` (`ModelViewSet`) + `POST /<id>/publish/` + `POST /<id>/unpublish/` | Multipart PDF upload (`.pdf`, `%PDF-` header, max 5 MB). Publishing one automatically unpublishes others. |
| Messages | `GET/PATCH/DELETE /api/v1/admin/messages/` | Filter by `is_read`, `is_archived`; search. Read-only content; update flags or delete. |
| Settings | `GET/PUT/PATCH /api/v1/admin/settings/` | Singleton site settings. |
