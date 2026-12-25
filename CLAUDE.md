# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Django portfolio site whose content is edited in the admin panel. Server-rendered templates with plain CSS and JS: no frontend build step and no linter configured.

## Commands

Run from the repository root. The virtual environment is `.venv/`.

```bash
source .venv/bin/activate
pip install -r backend/requirements.txt   # requirements-mysql.txt when using MySQL
python manage.py migrate                  # also creates the initial content
python manage.py runserver                # site at /, admin at /admin/
python manage.py test portfolio           # all tests
python manage.py test portfolio.tests.PortfolioViewTests.test_valid_contact_submission_is_saved
python manage.py makemigrations portfolio
```

Always give `test` the `portfolio` label. Plain `python manage.py test` finds 0 tests, because the app lives under `backend/`.

## Architecture

- The root `manage.py` puts `backend/` on `sys.path`, so modules import as `config` and `portfolio`. A WSGI/ASGI server needs `backend/` on `PYTHONPATH`.
- Templates and static files are in `frontend/`, outside the app, and are wired up in `backend/config/settings.py`.
- Settings come from `.env` (see `.env.example`). The default is SQLite; MySQL is used only when `DB_ENGINE=django.db.backends.mysql`. `DEBUG=False` turns on the HTTPS redirect and secure cookies.
- `db.sqlite3` and `media/` are gitignored, so edits made in the admin and uploaded images exist only on this machine. A fresh clone gets just the content in the migrations.
- The contact form only saves a `ContactMessage` for the admin. The `EMAIL_*` settings exist, but nothing sends email.
- `Bootcamp_Portfolio/` is a nested clone of this same GitHub repository at its first commit, tracked as a gitlink with no `.gitmodules`. It is not part of the site. The sibling `../durga-portfolio-backup-*` directories are old snapshots; do not edit them, and leave them out of searches.

### Content lives in the database

Page text belongs in models, not templates. `Profile`, `SiteSettings` and `Resume` are `SingletonModel`s (always pk 1); read the first two with `.load()`, which falls back to an unsaved instance with the field defaults. `portfolio.views.site_context` is a context processor that gives every template `site`, `profile`, `social_links`, `sections` and `has_resume`.

Several text fields hold lists, one item per line, and are parsed by model properties (`skill_list`, `responsibility_list`, `interest_list`, and `detail_list` for `Label: value` lines).

### Sections

The home page and the menu are both built from `Section` rows, in `sort_order`. `Section.key` ties together the template (`portfolio/sections/<key>.html`), the HTML `id` and the menu anchor. `visible_sections()` in `views.py` drops sections that are switched off or have no entries.

Sections cannot be added in the admin. A new one needs a key in `Section.KEYS`, a template, a data migration creating its row, and, if it lists entries, a queryset in both `visible_sections()` and the `home` context.

### Content migrations

The initial content comes from data migrations, and the tests rely on it (for example the Cats vs Dogs project), as they have no fixtures. Changing a model default does not change an existing record. To change existing content in code, add a migration that updates only rows still holding the old text, so that admin edits are kept (see `0004_move_page_text.py` and `0009_fifth_semester.py`).

### Styling

- The design is black and white plus one accent colour. The accent comes from `SiteSettings.accent_color`, set as `--accent` on `<html>` in `base.html`. `validate_accent` requires it to be readable on white.
- Use the CSS variables at the top of `style.css` (`--ink`, `--paper`, `--quiet`, `--link`, and the `--band-*` set for inverted sections) so that both themes work. Breakpoints are in `responsive.css`.
- The visitor's theme is stored in `localStorage` as `portfolio-theme`. It is applied by an inline script in `base.html` before the page is drawn; `theme.js` handles only the switch.
- `main.js` adds the scroll reveal to a fixed list of selectors, so new kinds of content must be added there to animate.
