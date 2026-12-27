# Admin CMS Guide

## Creating the Single Administrator Account

This portfolio intentionally has **no public registration** and enforces a **single administrator** model.

Create your administrator interactively (recommended):

```bash
cd backend
source .venv/bin/activate
python manage.py create_portfolio_admin
```

Or provide credentials through environment variables (for headless deployment shells):

```bash
PORTFOLIO_ADMIN_USERNAME="your_admin" \
PORTFOLIO_ADMIN_EMAIL="you@example.com" \
PORTFOLIO_ADMIN_PASSWORD="use-a-strong-unique-password" \
python manage.py create_portfolio_admin
```

To replace or reset the existing administrator account:

```bash
python manage.py create_portfolio_admin --replace
```

Passwords must pass Django's password validators (minimum 10 characters, not common, not entirely numeric).

## Managing Portfolio Content

Sign in at `/admin/login`.

- **Dashboard**: View counts for projects, unread messages, skills, education, experience, certifications, and the currently published resume.
- **Profile**: Edit full name, professional title, hero headline, short bio, About Me text, contact details, social URLs (GitHub, LinkedIn, website), availability badge text, and upload/replace your profile photo (JPG/PNG/WebP, max 5 MB).
- **Projects**: Create projects as **Draft** while editing. Draft projects never appear on the public website or public APIs. Set **Published** when ready, **Featured** to display on the homepage, and **Display Order** to control sorting. Attach gallery screenshots after saving a project.
- **Skills / Education / Experience / Certifications**: Full create, edit, search, filter, and delete management with confirmation dialogs.
- **Resume**: Upload PDF files (validated for `.pdf` extension, `%PDF-` signature, and max 5 MB). Publishing a resume automatically unpublishes any previously active resume and enables the public **Download Resume** button.
- **Messages**: Read visitor contact messages, mark read/unread, archive/unarchive, search, and delete spam or old inquiries.
- **Settings**: Control site title, SEO meta description, hex accent color (default `#2563EB`), public contact email, footer text, and visibility toggles for the availability badge and GitHub Profile section.
