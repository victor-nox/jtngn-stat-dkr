# Jettingen.fr — Statamic Municipal Website

## Project Overview

Official website for the commune of Jettingen (Haut-Rhin, Alsace, France). All content is in French. Built with Statamic 6 (flat-file CMS) on Laravel 13, deployed on Railway via Docker.

## Design state (2026-05-06)

Site runs on the **v3 heraldic system**, on branch `feature/redesign-v3` (PR pending). Two earlier iterations were rejected and remain in history:

1. **v1 — editorial/gazette (Fraunces serif)** — merged as PR #1 (`a02a263`), rejected as generic AI-slop.
2. **v2 — L'Almanach de Jettingen** — open as PR #2 (`1fde047`), rejected as unreadable. Will stay open until v3 ships, then be closed as superseded.

**v3** is the accepted design: heraldic palette (paper/ink/gules), Inter Tight + Spectral italic accent serif, white cards on warm paper, blason in the masthead, *Geltige* Spectral italic in the wordmark as the bilingual identity beat. The full plan, decisions, and per-phase recipes live in `.design/REDESIGN.md`.

## Tech Stack

- **CMS**: Statamic 6 (`statamic/cms ^6.0`) — flat-file, no database for content
- **Framework**: Laravel 13 (`laravel/framework ^13.0`)
- **PHP**: ^8.4 (locked Symfony packages require 8.4+)
- **Frontend**: Tailwind CSS 4 + Vite 7 + Antlers templating + Alpine.js (search/filter/mobile nav)
- **Deployment**: Railway (Docker) — `php:8.4-cli` with `php artisan serve`
- **SSG**: `statamic/ssg ^4.1` available but not used in current deployment

## Commands

```bash
# Development (runs artisan serve + queue + pail + vite concurrently)
composer dev

# Build frontend assets
npm run build

# Run tests
composer test                    # or: php artisan test

# Lint PHP
./vendor/bin/pint

# Docker
docker build -t jettingen .
docker run -e PORT=8080 -p 8080:8080 jettingen

# Statamic CLI
php please                       # list all Statamic commands
php please stache:warm           # warm the content cache
php please user:password EMAIL   # reset a user's password
```

## Architecture

### Content (flat-file YAML/Markdown in `content/`)

| Type | Location | Details |
|------|----------|---------|
| **Pages** | `content/collections/pages/` | 8 pages: home, mairie, demarches, commune, vie-locale, agenda, actualites, contact |
| **Articles** | `content/collections/articles/` | News articles, date-sorted desc, route: `/actualites/{slug}` |
| **Élus** | `content/collections/elus/` | Mayor + adjoints — name, role, portfolio, since, photo, accent_color, order |
| **Services municipaux** | `content/collections/services_municipaux/` | Service desks — name, agent, email, phone, order |
| **Conseil meetings** | `content/collections/conseil_meetings/` | Council sessions — date, title, status, agenda + compte-rendu PDFs |
| **Démarches** | `content/collections/demarches/` | Administrative procedures — title, category, channel, target_url, body, order |
| **Events** | `content/collections/events/` | Agenda — title, date, time_start/end, place, category, body |
| **Globals** | `content/globals/` | `site_settings` — site name, address, phone, email, hours, social links |
| **Navigation** | `content/navigation/` | `main_nav` — built from pages collection |
| **Taxonomies** | `content/taxonomies/` | `categories` (articles), `demarche_categories`, `event_categories` |

### Blueprints (`resources/blueprints/`)

Per-collection blueprints under `resources/blueprints/collections/{handle}/`. Per-page blueprints under `resources/blueprints/collections/pages/{slug}.yaml`. Key fields:

- **home**: hero copy, alert card, featured article relation, structured opening hours grid (mairie hours card)
- **mairie**: subtitle, permanence_text, content
- **demarches**: title, intro, search placeholder
- **commune**: subtitle, content, optional chiffres clés overrides
- **vie-locale**: subtitle, sections replicator (4 sets: title, description, items list of links)
- **agenda**: title, intro, season label, ical_url (stub)
- **contact**: content (form rendered in template via `{{ form:create handle="contact" }}`)
- **article**: title, date (required), category (taxonomy), cover_image, lead, content
- **elu / service / meeting / demarche / event**: see content table above

### Views (`resources/views/`)

```
layout.antlers.html              # Master layout — Inter Tight + Spectral fonts, Vite assets, header/footer
home.antlers.html                # Hero (60/40 photo split), alert, mairie hours card, à-la-une, news row, démarches teaser
mairie.antlers.html              # Page header, élus (Maire feature + adjoints 2×2), conseil municipal, services + contact
demarches.antlers.html           # Page header, search bar (Alpine filter), 6-category grid, help strip
commune.antlers.html             # Page header, prose body, sticky chiffres clés sidebar
vie-locale.antlers.html          # Page hero (text + photo), 2×2 sections grid
agenda.antlers.html              # Page hero, filter bar (Alpine), event rows
actualites.antlers.html          # Page header, 3-col article grid, pagination
articles/show.antlers.html       # Page header (breadcrumb + cat + date + title), cover, prose, related row
contact.antlers.html             # Page header, 2-col form + sidebar, plan d'accès SVG
default.antlers.html             # Fallback — page header + prose
errors/404.antlers.html          # 404 — page header + quick links
partials/
  header.antlers.html            # 68px sticky — blason + Jettingen + Geltige italic + microcopy + nav (hamburger <1024)
  footer.antlers.html            # Démarches courantes band (suppressible) + 4-col + civic baseline
  breadcrumb.antlers.html        # Accueil / current — 11px uppercase
```

### Design System

Heraldic palette + Inter Tight + Spectral italic, defined as Tailwind 4 `@theme` tokens in `resources/css/site.css`:

| Token | Hex | Usage |
|-------|-----|-------|
| `paper` | `#f3f1ea` | Page background |
| `paper-warm` | `#f7f5ee` | Section bg, footer band |
| `card` | `#ffffff` | Card backgrounds (white on warm paper) |
| `ink` | `#1a1d1a` | Body text, primary |
| `ink-soft` | `#3f4540` | Secondary text |
| `ink-mute` | `#7a8077` | Tertiary, captions, meta |
| `rule` | `#d6d2c5` | Card borders, dividers |
| `rule-soft` | `#e6e2d6` | Inner dividers |
| `gules` | `#a8202a` | Brand red — eyebrows, accent words, links, alerts |
| `gules-deep` | `#7a1820` | Hover state |
| `argent` | `#9c9890` | Heraldic silver — sparing |
| `error` | `#a8202a` | Form errors (alias of gules) |

Typography:
- **Body / UI**: `Inter Tight` (Google Fonts, `--font-body`) — weights 400/500/600/700
- **Accent serif**: `Spectral` italic (Google Fonts, `--font-accent`) — used for one word per H1, captions, dates, small editorial flourishes; never as a third family for body
- **No Material Symbols / icon font** — inline SVGs only

Signature patterns:
- **H1**: `Plain words {Spectral italic gules accent} plain words.` Accent at +6px relative to base.
- **Eyebrow**: 11px / 700 / 0.14–0.16em / uppercase / gules, often paired with a 16×1px rule via `::before`. Class `.eyebrow` defined in `site.css`.
- **Section padding**: 56px desktop, 20px mobile.
- **Cards**: white bg on paper, 1px rule border, no border-radius. Featured variant: `border-top: 3px solid gules`.
- **Buttons**: gules bg, paper text, 14×28 padding, uppercase 0.04em letter-spacing, no border-radius.
- **Prose links**: `border-bottom: 1px solid gules` not `text-decoration`.

### JavaScript (`resources/js/site.js`)

Alpine.js + a small vanilla layer:
- Alpine components registered: `demarchesFilter` (search input on /demarches), `agendaFilter` (category toggle on /agenda).
- Mobile nav hamburger uses inline `x-data` in the header partial.
- Vanilla: smooth scroll for anchor links, back-to-top button (>300px scroll), external link `target="_blank"` rewriting.

## Deployment

### Railway (current — `victor-nox/jtngn-stat-dkr`)

Multi-stage Docker build:
1. **Stage 1** (`node:20-alpine`): `npm ci && npm run build` → `public/build/`
2. **Stage 2** (`php:8.4-cli`): Composer install, copy built assets, `php artisan serve`

`docker-entrypoint.sh` handles: `.env` generation, `APP_KEY` generation, config/route/view caching.

**Required env vars in Railway:**
- `APP_URL=https://your-domain.up.railway.app` (asset URLs depend on this)

**Critical config:** `bootstrap/app.php` has `trustProxies(at: '*')` — required for Railway's reverse proxy to pass correct scheme/host. Without this, asset URLs break.

**Known constraint:** Filesystem is ephemeral — CP edits are lost on redeploy. Content is managed via git.

### Vercel (abandoned — `victor-nox/jtngn-stat`)

Was configured for SSG (`php please ssg:generate` → `storage/app/static`). Abandoned because Vercel's Amazon Linux 2023 build environment has no PHP 8.4 packages, and Remi repo is incompatible with AL2023.

## Routes

A single 301 redirect lives in `routes/web.php`: `/vie-quotidienne` → `/vie-locale` (added in Phase 5 after the slug rename). Otherwise Statamic handles all routing via collections and the page tree.

## Forms

**Contact form** (`resources/forms/contact.yaml`):
- Fields: prenom (required), nom (required), email (required, validated), phone, subject (required, select), message (required, min:10), rgpd_consent (accepted)
- Honeypot: `website` field for spam prevention
- Template handles success/error states with French validation messages

## Users

File-based (`users/` directory, YAML). One admin user: `admin@jettingen.fr` (super admin). Control Panel at `/cp`.

## Code Style

- **PHP**: Laravel Pint (`./vendor/bin/pint`) — PSR-12 based
- **Indentation**: 4 spaces (PHP, JS, CSS), 2 spaces (YAML) — see `.editorconfig`
- **Line endings**: LF
- **Templates**: Antlers syntax `{{ }}`, not Blade
- **CSS**: Tailwind utility classes, custom properties via `@theme` block. No separate CSS component files — styles are in templates via utility classes or in `site.css`

## Important Patterns

- **Glide for images** — use `{{ glide:field width="x" height="y" }}` in templates, not raw image paths
- **Blueprints define content models** — add fields in `resources/blueprints/`, not in PHP
- **Partials for reuse** — shared UI in `resources/views/partials/`
- **Site settings via globals** — address, phone, email, hours accessed as `{{ site_settings:field }}`
- **Alpine for interactivity** — register named components in `site.js`; reference by name in `x-data="componentName"` so Antlers doesn't try to interpolate `{ }`
- **Footer démarches band** — set `{{ hide_demarches_band = true }}` in a template (e.g. `/demarches` itself) to suppress the redundant band

## Testing

PHPUnit with SQLite in-memory for tests. Test structure:
```
tests/
  Feature/ExampleTest.php
  Unit/ExampleTest.php
  TestCase.php
```

Run: `composer test` or `php artisan test`
