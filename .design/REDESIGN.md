# Jettingen.fr — Redesign v3

Source-of-truth document for the third redesign attempt. Read this cold to resume work in any session.

## Context

Previous attempts:

- **v1 — Sundgau editorial** (merged PR #1, commit `a02a263`). Rejected as "AI slop" — generic Tailwind editorial template with Fraunces serif.
- **v2 — L'Almanach de Jettingen** (open PR #2, branch `feature/almanach-de-jettingen`, commit `1fde047`). Concept liked but result rejected as "not readable for humans" — a virtuoso almanach pastiche (Bodoni masthead, ephemeris ribbon, drop caps, Roman-numeral chiffres, 2-column body, paper-grain overlay) that buried the actual municipal information under typographic theatre. **Will remain unmerged.**

**v3** ports the design proposal Claude Design produced into Statamic. The design is significantly more restrained and information-first while keeping a strong local identity (heraldic palette, Spectral italic accents, blason in the masthead, *Geltige* Alsatian touch).

## Source artifacts

- **Design proposal:** `ext/jtngn/site/` — six React+Babel-standalone HTML pages (untracked, kept as local reference). Files: `index.html`, `mairie.html`, `demarches.html`, `vie-locale.html`, `agenda.html`, `contact.html`, plus shared `site-chrome.jsx`.
- **Bundled standalone export:** `ext/jtngn/site-bundle/` (1.8 MB inlined per page).
- **Assets ported:** `public/img/fountain.jpg` (renamed from `jettingen.jpg`, MD5 matched the design source), `public/img/blason.png` (copied from `ext/jtngn/site/jettingen-blason.png`).
- **Branch:** `feature/redesign-v3`, off `main` (commit `8e1087a`).

## Decisions (locked at Phase 0, 2026-04-27)

| # | Question | Decision |
|---|---|---|
| 1 | `/commune` page | **Keep**, redesign to new system, add as 7th nav item between Mairie and Vie locale |
| 2 | Tri-lang switcher (FR/DE/Elsässisch) in header | **Drop** entirely — broken UX without real translations. Keep *Geltige* Spectral italic in masthead as the bilingual identity beat |
| 3 | Agenda content model | **New `events` collection** (not extending `articles`) — events have time, place, category, are forward-looking |
| 4 | Élus / services / démarches / conseil-meetings storage | **Collections** (4 new blueprints) — content-editable, not hardcoded |
| 5 | `/vie-quotidienne` → `/vie-locale` slug rename | **Add 301 redirect** in Laravel routing |
| 6 | Démarches search input | **Wire up with Alpine.js** client-side filter |
| 7 | Agenda category filter buttons | **Wire up with Alpine.js** (same pattern) |
| 8 | iCal feed for `/agenda` | **Defer.** Stub the link, implement post-launch |
| 9 | Contact form `name` field | **Split** into `prenom` + `nom` to match design — update `resources/forms/contact.yaml` |
| 10 | PR #2 (Almanach) | **Leave open and unmerged.** Archive when v3 ships |
| 11 | Mobile responsive | **Sweep at end** (Phase 10), not inline per-page |
| 12 | Asset naming in `public/img/` | `fountain.jpg`, `blason.png` |

## Design tokens

### Palette (heraldic vocabulary)

| Token | Hex | Usage |
|---|---|---|
| `paper` | `#f3f1ea` | Page background |
| `paper-warm` | `#f7f5ee` | Section bg, footer band |
| `bg-card` | `#ffffff` | Card backgrounds (signature: white cards on warm paper) |
| `ink` | `#1a1d1a` | Body text, primary |
| `ink-soft` | `#3f4540` | Secondary text |
| `ink-mute` | `#7a8077` | Tertiary, captions, meta |
| `rule` | `#d6d2c5` | Card borders, dividers |
| `rule-soft` | `#e6e2d6` | Inner dividers |
| `gules` | `#a8202a` | **Brand red.** Eyebrows, links, accent words, alerts. Heraldic |
| `gules-deep` | `#7a1820` | Hover, deeper red |
| `argent` | `#9c9890` | Heraldic silver — reserved, sparing use |

### Type

- **Inter Tight** — UI, body, default. Weights 400/500/600/700.
- **Spectral italic** — accent serif for one word per H1, captions, dates, "ou parcourez par catégorie", small editorial flourishes. Weights 400/500.
- **No third family.** Bodoni Moda, Newsreader, IBM Plex Mono are all out.

### Signature patterns

- **H1 form:** `Plain words {Spectral italic gules accent} plain words.` Accent at +6px (e.g., 56 / 62), letter-spacing -0.012em.
- **Eyebrow:** 11px / 700 / 0.14–0.16em letter-spacing / uppercase / `gules`.
- **Section padding:** `padding: 56px` horizontal as the page rhythm.
- **Header:** 68px high — blason 46px + wordmark + *Geltige* italic + microcopy + nav.
- **Card border-top variant:** `3px solid gules` for "featured" cards.

## Sitemap delta

| Current Statamic | v3 target | Phase |
|---|---|---|
| `/` (home, Almanach) | `/` Accueil | 2 |
| `/actualites` | `/actualites` (redesigned) | 7 |
| `/actualites/{slug}` | `/actualites/{slug}` (new design — gap, extrapolated) | 7 |
| `/commune` | `/commune` (kept, redesigned) | 9 |
| `/mairie` | `/mairie` (services moved to /demarches) | 3 |
| — | **`/demarches`** (NEW) | 4 |
| `/vie-quotidienne` | **`/vie-locale`** (renamed, 301 from old) | 5 |
| — | **`/agenda`** (NEW page + new `events` collection) | 6 |
| `/contact` | `/contact` (redesigned, form split) | 8 |

**Final nav order:** Accueil · Mairie · Démarches · La Commune · Vie locale · Agenda · Actualités · Contact (8 items — verify it fits in header at 1440px during Phase 1; if cramped, drop Actualités from primary nav and link from home + footer).

## New content models (Phase 3, 4, 6)

| Blueprint | Fields | Phase |
|---|---|---|
| `elus` (collection) | name, role (Maire / 1er adjoint / etc.), portfolio, since, photo, accent_color | 3 |
| `services_municipaux` (collection) | name, agent_name, email, phone | 3 |
| `conseil_meetings` (collection) | date, title, status (à venir / publié), agenda_pdf, compte_rendu_pdf | 3 |
| `demarches` (collection) | title, category, description, channel (en-ligne / en-mairie / rendez-vous), target_url, body | 4 |
| `events` (collection) | date, time, place, category, body | 6 |
| `demarche_categories` (taxonomy) | État civil, Identité, Logement, Famille, Citoyenneté, Vie pratique | 4 |
| `event_categories` (taxonomy) | Conseil, Festif, Solidarité, Environnement, Culture, Mairie | 6 |

## Phase tracker

Each phase ends in one atomic commit on `feature/redesign-v3`.

| # | Phase | Status | Commit |
|---|---|---|---|
| 0 | Setup, decisions, asset port | **in progress** | — |
| 1 | Tokens & shared chrome (header, footer, layout, breadcrumb) | pending | |
| 2 | Home page | pending | |
| 3 | `/mairie` + 3 new collections (elus, services, meetings) | pending | |
| 4 | `/demarches` (new page + collection + taxonomy) | pending | |
| 5 | `/vie-locale` (rename + redesign + 301) | pending | |
| 6 | `/agenda` (new page + `events` collection + taxonomy) | pending | |
| 7 | `/actualites` index + article single | pending | |
| 8 | `/contact` (form split + map SVG + sidebar) | pending | |
| 9 | `/commune` redesign + 404 | pending | |
| 10 | Mobile responsive sweep (390 / 768 / 1024 / 1440) | pending | |
| 11 | Cleanup, dead-asset removal, deploy check | pending | |

## Known risks

- **Spectral italic at small sizes** can break readability on mobile. Pin to display (≥24px); fall back to Inter italic for body italics.
- **Pure white cards on warm paper** depend on photo desaturation matching the prototype's tone. If `fountain.jpg` is too saturated, cards will look dirty — apply Glide treatment or CSS filter.
- **Heraldic-red usage** is broader than the original "alerts only" rule. Accepted because gules is a coherent brand color here. The active alert is differentiated by left border + "Alerte" tag.
- **No mobile mocks** — Phase 10 is design judgment, not translation. Conservative: stack heroes, collapse grids, scale H1s 62→36, hamburger nav.
- **Slug rename `/vie-quotidienne` → `/vie-locale`** — verified only one in-repo reference (in `home.antlers.html`, being rewritten Phase 2). External inbound links handled by 301 redirect.
- **Form-field rename** (`name` → `prenom`+`nom`) is a stateless contact form; no migration concern.

## Resuming work in a future session

1. Read this doc.
2. `git checkout feature/redesign-v3`.
3. Find the next phase with `status: pending` in the tracker above.
4. Read the prototype HTML for that page in `ext/jtngn/site/<page>.html`.
5. Read the corresponding current Antlers template in `resources/views/`.
6. Implement, commit, update the tracker row to `done` with the commit SHA.
7. Move to the next phase.

Each phase is independently revertable (`git revert <sha>`) and verifiable in `composer dev` at the corresponding URL.
