# Jettingen.fr — Statamic Municipal Website

## Project Overview

Official website for the commune of Jettingen (Haut-Rhin, Alsace, France). All content is in French. Built with Statamic 6 (flat-file CMS) on Laravel 13, deployed on Railway via Docker.

## Design state (2026-04-20)

Two redesign iterations attempted on `feature/*` branches:

1. **#1 merged — editorial/gazette (Fraunces serif)** — rejected by user as generic AI-slop.
2. **#2 open — L'Almanach de Jettingen** (branch `feature/almanach-de-jettingen`, commit `1fde047`). Concept: provincial almanach — Bodoni Moda masthead, Newsreader body, IBM Plex Mono ephemeris ribbon with dynamic saints/moon/sun, rubric-red semantic accents, French/Alsatian bilingual touches, Carnet du village, etc. User liked the idea but found it **not readable enough for humans** — design needs another pass before merge.

**Next pass (TBD):** keep the provincial/Sundgau voice but dial back density; improve reading ergonomics (line lengths, type sizes, contrast), reduce the typographic density of the Almanach, probably prune or relegate the ephemeris/Carnet flourishes that compete with the actual municipal information. Home remains the make-or-break page.

## Tech Stack

- **CMS**: Statamic 6 (`statamic/cms ^6.0`) — flat-file, no database for content
- **Framework**: Laravel 13 (`laravel/framework ^13.0`)
- **PHP**: ^8.4 (locked Symfony packages require 8.4+)
- **Frontend**: Tailwind CSS 4 + Vite 7 + Antlers templating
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
| **Pages** | `content/collections/pages/` | 6 pages: home, actualites, commune, mairie, vie-quotidienne, contact |
| **Articles** | `content/collections/articles/` | News articles, date-sorted desc, route: `/actualites/{slug}` |
| **Globals** | `content/globals/` | `site_settings` — site name, address, phone, email, hours, social links |
| **Navigation** | `content/navigation/` | `main_nav` — auto-generated from pages collection |
| **Taxonomies** | `content/taxonomies/` | `categories` — used by articles |

### Blueprints (`resources/blueprints/`)

Each page has a dedicated blueprint. Key fields:

- **home**: `alert_text`, `hero_image`, `hero_cta_text`, `hero_cta_link`, `content`
- **mairie**: `subtitle`, `content`, `maire_nom`, `maire_depuis`
- **article**: `content`, `date` (required), `category` (select: travaux/education/evenement/environnement/loisirs/transport), `cover_image`
- **contact**: `content` (form is in the template)
- **commune/vie**: `subtitle`, `content`

### Views (`resources/views/`)

```
layout.antlers.html              # Master layout — fonts, Vite assets, header/footer
home.antlers.html                # Hero, alert banner, quick-access cards, latest articles
actualites.antlers.html          # Articles grid (3-col responsive)
articles/show.antlers.html       # Single article view
commune.antlers.html             # Commune info + chiffres clés sidebar
mairie.antlers.html              # Town hall + mayor info + services grid
vie.antlers.html                 # Daily life, associations, events
contact.antlers.html             # Contact form + sidebar info
default.antlers.html             # Fallback template
errors/404.antlers.html          # 404 page
partials/
  header.antlers.html            # Sticky header, desktop nav, mobile menu
  footer.antlers.html            # 4-col footer, contact, nav, social links
  breadcrumb.antlers.html        # Breadcrumb with parent support
```

### Design System

Material Design 3 inspired, defined as Tailwind `@theme` tokens in `resources/css/site.css`:

| Token | Color | Usage |
|-------|-------|-------|
| `primary` | `#14422d` | Dark green — headers, links, CTAs |
| `primary-container` | `#2d5a43` | Darker green — card backgrounds |
| `secondary` | `#964824` | Rust — accents |
| `tertiary` | `#0b3b6d` | Navy blue — vie-quotidienne section |
| `surface` | `#faf9f5` | Off-white — page background |
| `error` | `#ba1a1a` | Red — form errors |

Typography:
- **Headlines**: `Noto Serif` (Google Fonts, `--font-headline`)
- **Body/Labels**: `Public Sans` (Google Fonts, `--font-body`)
- **Icons**: Material Symbols Outlined

### JavaScript (`resources/js/site.js`)

Vanilla JS, no framework. Features:
- Smooth scroll for anchor links (accounts for sticky header height)
- Intersection Observer animations on cards (`.article-card`, `.event-card`, `.quick-link-card`)
- Back-to-top button (appears after 300px scroll)
- External link handling (`target="_blank"`, `rel="noopener noreferrer"`)
- Lazy image loading (`data-src` attribute)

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

## Forms

**Contact form** (`resources/forms/contact.yaml`):
- Fields: name (required), email (required, validated), phone, subject (required), message (required)
- Honeypot: `website` field for spam prevention
- Template handles success/error states with validation messages

## Users

File-based (`users/` directory, YAML). One admin user: `admin@jettingen.fr` (super admin). Control Panel at `/cp`.

## Code Style

- **PHP**: Laravel Pint (`./vendor/bin/pint`) — PSR-12 based
- **Indentation**: 4 spaces (PHP, JS, CSS), 2 spaces (YAML) — see `.editorconfig`
- **Line endings**: LF
- **Templates**: Antlers syntax `{{ }}`, not Blade
- **CSS**: Tailwind utility classes, custom properties via `@theme` block. No separate CSS component files — styles are in templates via utility classes or in `site.css`

## Important Patterns

- **No custom controllers or routes** — Statamic handles all routing via collections and the page tree
- **Glide for images** — use `{{ glide:field width="x" height="y" }}` in templates, not raw image paths
- **Blueprints define content models** — add fields in `resources/blueprints/`, not in PHP
- **Partials for reuse** — shared UI in `resources/views/partials/`
- **Site settings via globals** — address, phone, email, hours accessed as `{{ site_settings:field }}`
- **Articles use categories** — select field in blueprint, not taxonomy terms (taxonomy exists but is empty)

## Testing

PHPUnit with SQLite in-memory for tests. Test structure:
```
tests/
  Feature/ExampleTest.php
  Unit/ExampleTest.php
  TestCase.php
```

Run: `composer test` or `php artisan test`
