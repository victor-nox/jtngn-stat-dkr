# Jettingen.fr — Redesign v3

Source-of-truth document for the third redesign attempt. **Read this cold to resume work in any session.** This doc is self-contained: it captures every decision, design token, content model, and per-phase implementation recipe needed to finish the job without reading any prior conversation.

---

## How to use this document

If you are a new Claude session opening this file:

1. **Skim the [Phase tracker](#phase-tracker)** to find the next phase with `pending` status.
2. **Open the [Phase recipe](#phase-recipes) for that phase.** Each recipe lists its design source file (`ext/jtngn/site/*`), the templates it replaces, and concrete implementation notes.
3. **Read the design source** (`ext/jtngn/site/<page>.html`) — that's the React+Babel prototype Claude Design produced and the user accepted. It defines layout, copy, and component shapes.
4. **Read the current Antlers template** in `resources/views/` to see what's being replaced.
5. **Implement, commit atomically**, update the tracker row to `done` with the commit SHA, move on.

Each phase is independently revertable (`git revert <sha>`) and verifiable in `composer dev` at the corresponding URL. Phases must run **in order** unless explicitly noted as parallelizable — later phases depend on tokens, chrome, and collections established earlier.

**Do not commit `ext/`.** It is the local design source artefact and stays untracked.

---

## Context

Two prior redesigns failed:

- **v1 — Sundgau editorial** (merged PR #1, commit `a02a263`). Rejected as "AI slop" — generic Tailwind editorial template with Fraunces serif.
- **v2 — L'Almanach de Jettingen** (open PR #2, branch `feature/almanach-de-jettingen`, commit `1fde047`). Concept liked but result rejected as "not readable for humans" — a virtuoso almanach pastiche (Bodoni masthead, ephemeris ribbon, drop caps, Roman-numeral chiffres, 2-column body, paper-grain overlay) that buried the actual municipal information under typographic theatre. **Will remain unmerged.**

**v3** ports the design proposal Claude Design produced into Statamic. The design is significantly more restrained and information-first while keeping a strong local identity (heraldic palette, Spectral italic accents, blason in the masthead, *Geltige* Alsatian touch).

---

## Source artefacts

- **Design proposal:** `ext/jtngn/site/` — six React+Babel-standalone HTML pages (untracked, kept as local reference). Files: `index.html`, `mairie.html`, `demarches.html`, `vie-locale.html`, `agenda.html`, `contact.html`, plus shared `site-chrome.jsx`.
- **Bundled standalone export:** `ext/jtngn/site-bundle/` (1.8 MB inlined per page).
- **Assets ported:** `public/img/fountain.jpg` (renamed from `jettingen.jpg`, MD5 matched the design source), `public/img/blason.png` (copied from `ext/jtngn/site/jettingen-blason.png`).
- **Branch:** `feature/redesign-v3`, off `main` (commit `8e1087a`).
- **Phase 0 commit:** `bb78924`.

---

## Decisions (locked at Phase 0, 2026-04-27)

| # | Question | Decision |
|---|---|---|
| 1 | `/commune` page | **Keep**, redesign to new system, add as 4th nav item between Démarches and Vie locale |
| 2 | Tri-lang switcher (FR/DE/Elsässisch) in header | **Drop** entirely — broken UX without real translations. Keep *Geltige* Spectral italic in masthead as the bilingual identity beat |
| 3 | Agenda content model | **New `events` collection** (not extending `articles`) — events have time, place, category, are forward-looking |
| 4 | Élus / services / démarches / conseil-meetings storage | **Collections** (5 new blueprints) — content-editable, not hardcoded |
| 5 | `/vie-quotidienne` → `/vie-locale` slug rename | **Add 301 redirect** in Laravel routing |
| 6 | Démarches search input | **Wire up with Alpine.js** client-side filter |
| 7 | Agenda category filter buttons | **Wire up with Alpine.js** (same pattern) |
| 8 | iCal feed for `/agenda` | **Defer.** Stub the link, implement post-launch |
| 9 | Contact form `name` field | **Split** into `prenom` + `nom` to match design — update `resources/forms/contact.yaml` |
| 10 | PR #2 (Almanach) | **Leave open and unmerged.** Archive when v3 ships |
| 11 | Mobile responsive | **Sweep at end** (Phase 10), not inline per-page |
| 12 | Asset naming in `public/img/` | `fountain.jpg`, `blason.png` |

If any decision changes mid-flight, update this table AND any affected phase recipe in the same commit.

---

## Design tokens

### Palette (heraldic vocabulary)

Defined as Tailwind 4 `@theme` tokens in `resources/css/site.css`. Use kebab-case so utilities like `bg-paper`, `text-ink-mute`, `border-rule`, `text-gules` work.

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
- Google Fonts URL: `https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&family=Spectral:ital,wght@0,400;0,500;1,400;1,500&display=swap`

### Signature patterns

- **H1 form:** `Plain words {Spectral italic gules accent} plain words.` Accent at +6px (e.g., 56 / 62), letter-spacing -0.012em.
- **Eyebrow:** 11px / 700 / 0.14–0.16em letter-spacing / uppercase / `gules`. Often paired with a 16px × 1px gules rule before the text.
- **Section padding:** `padding: 56px` horizontal as the page rhythm (collapses to ~20px on mobile in Phase 10).
- **Header:** 68px high — blason 46px + wordmark + *Geltige* italic + microcopy + nav. No lang switcher.
- **Card border-top variant:** `3px solid gules` for "featured" cards (alert, à-la-une overlay, contact mairie sidebar).
- **Cards:** `bg-card` (white) on `paper` page bg, `1px solid rule` border, no border-radius.
- **Buttons:** 14×28px padding, `bg-gules` `text-paper` uppercase 0.04em letter-spacing, no border-radius, no shadow.
- **Links in prose:** underlined with `border-bottom: 1px solid currentColor; padding-bottom: 1px;` (not `text-decoration: underline`).

---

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

**Final nav order:** Accueil · Mairie · Démarches · La Commune · Vie locale · Agenda · Actualités · Contact (8 items — verify it fits in header at 1440px during Phase 1; if cramped, drop "Actualités" from primary nav and link from home + footer).

---

## New content models

To create across phases 3, 4, 6.

| Blueprint | Type | Fields | Phase |
|---|---|---|---|
| `elus` | collection | name, role (Maire / 1er-adjoint / 2e-adjoint / 3e-adjoint / 4e-adjoint / conseiller), portfolio, since (date), photo (asset), accent_color (text), order (int) | 3 |
| `services_municipaux` | collection | name, agent_name, email, phone, order | 3 |
| `conseil_meetings` | collection | date, title, status (à-venir / publié), agenda_pdf (asset), compte_rendu_pdf (asset) | 3 |
| `demarches` | collection | title, category (taxonomy), description, channel (en-ligne / en-mairie / rendez-vous), target_url, body, order | 4 |
| `events` | collection | title, date, end_date, time_start, time_end, place, category (taxonomy), body | 6 |
| `demarche_categories` | taxonomy | État civil, Identité, Logement & urbanisme, Famille & scolarité, Citoyenneté, Vie pratique | 4 |
| `event_categories` | taxonomy | Conseil, Festif, Solidarité, Environnement, Culture, Mairie | 6 |

Existing `articles` collection (news) is kept and redesigned in Phase 7, not migrated.

---

## Phase tracker

Each phase ends in one atomic commit on `feature/redesign-v3`. Update the row to `done` and record the SHA when finishing each phase.

| # | Phase | Status | Commit |
|---|---|---|---|
| 0 | Setup, decisions, asset port | **done** | `bb78924` |
| 1 | Tokens & shared chrome (header, footer, layout, breadcrumb) | **done** | `1b3d9a1` |
| 2 | Home page | **done** | `dcb2c54` |
| 3 | `/mairie` + 3 new collections (elus, services, meetings) | **done** | `5bb8de9` |
| 4 | `/demarches` (new page + collection + taxonomy + Alpine search) | **done** | `3403fb8` |
| 5 | `/vie-locale` (rename + redesign + 301 redirect) | **done** | `4c32c4a` |
| 6 | `/agenda` (new page + `events` collection + taxonomy + Alpine filter) | **done** | `c3f1bbb` |
| 7 | `/actualites` index + article single redesign | **done** | `4d277f7` |
| 8 | `/contact` (form split + map SVG + sidebar) | **done** | `432c3fb` |
| 9 | `/commune` redesign + 404 | **done** | `2d4088e` |
| 10 | Mobile responsive sweep (390 / 768 / 1024 / 1440) | **done** | `f1c0974` |
| 11 | Cleanup, dead-asset removal, deploy check | **done** | _resolved on commit_ |

---

## Phase recipes

Each recipe contains: **goal**, **source**, **replaces**, **files touched**, **new content** (if any), **implementation notes**, **verification**, **commit message**.

### Phase 1 · Tokens & shared chrome

**Goal:** Replace all v2 (Almanach) CSS tokens with the heraldic palette + Inter Tight + Spectral, and rewrite the three shared partials so every page has the new chrome before its body is migrated.

**Source:** `ext/jtngn/site/site-chrome.jsx` (the `THEME` object, `SiteHeader`, `SiteFooter`); any `ext/jtngn/site/*.html` for `<head>` reference (Google Fonts link, body bg).

**Replaces:**
- `resources/css/site.css` — Almanach `@theme` block + drop-cap, fleurons, paper-grain, `alm-*` utilities
- `resources/views/layout.antlers.html` — Almanach fonts, theme-color
- `resources/views/partials/header.antlers.html` — Almanach masthead + ephemeris ribbon
- `resources/views/partials/footer.antlers.html` — Almanach colophon
- `resources/views/partials/breadcrumb.antlers.html`

**Implementation notes:**

- Tailwind 4: define palette tokens in `@theme` block in `site.css`. Use kebab-case (`--color-paper`, `--color-paper-warm`, `--color-ink-mute`, `--color-gules`, etc.) so utilities resolve.
- Define font families: `--font-display: 'Inter Tight', system-ui, sans-serif;` `--font-accent: 'Spectral', serif;`. Or use a utility class `.font-accent { font-family: 'Spectral', serif; font-style: italic; }` for the italic-only Spectral usage.
- `body { font-family: 'Inter Tight', system-ui, sans-serif; background: var(--color-paper); color: var(--color-ink); }`. Drop the `body::before` paper-grain overlay completely.
- The 1440px-fixed-width frame in the prototype (`#page { width: 1440px; }`) is a designer artefact — drop it. Statamic site renders full-width responsive.
- **Layout** (`layout.antlers.html`): swap Google Fonts `<link>` to the v3 URL (Inter Tight + Spectral). Update `<meta name="theme-color" content="#f3f1ea">`. Update `<meta name="description">` default copy to drop the "Almanach & Gazette" framing.
- **Header partial** (`header.antlers.html`): 68px high, full-width with `padding: 0 56px`, `border-bottom: 1px solid var(--color-rule)`. Left: `<a href="/">` containing blason image (`/img/blason.png`, height 46px) + wordmark "Jettingen" (Inter Tight 20/700) + *Geltige* (`<span class="font-accent">` Spectral italic 17 gules) + "commune du Sundgau" microcopy (10px / 500 / 0.08em / uppercase / ink-mute / `border-left: 1px solid rule`, `padding-left: 12px`). Right: `<nav>` with `nav:main_nav` items. NO lang switcher (decision #2).
- **Nav active state:** `border-bottom: 2px solid var(--color-gules); padding-bottom: 24px; margin-bottom: -24px; color: var(--color-ink); font-weight: 600;`. Inactive: `color: var(--color-ink-soft); font-weight: 500;`. Use Statamic's `is_current` / `is_parent` flags.
- **Footer partial** (`footer.antlers.html`): three stacked sections.
  1. "Démarches courantes" band — `bg-paper-warm`, `border-top: 1px solid rule`, padding `16px 56px`, gules eyebrow + 5 quick links (Carte d'identité, Urbanisme, État civil, Scolaire 2026, Signaler un problème) + "Toutes les démarches en ligne →" right. Pass an Antlers parameter to suppress this band on `/demarches` itself.
  2. 4-col bottom — Mairie / Horaires / Liens utiles / Mentions. Pull `site_settings:address`, `site_settings:phone`, `site_settings:opening_hours` for the first two columns. Liens utiles: cc-sundgau.fr, haut-rhin.fr, service-public.fr.
  3. Civic baseline — "Liberté · Égalité · Fraternité" left, "jettingen.fr · © 2026" Spectral italic right.
- **Breadcrumb partial** (`breadcrumb.antlers.html`): simple `Accueil / <current>` with 11px / 500 / 0.16em uppercase. Mute → ink-600 for current page. Used on every non-home page.
- **Drop entirely** from `site.css`: `alm-masthead`, `alm-display`, `alm-display-italic`, `alm-sc`, `alm-running`, `alm-meta`, `alm-rubric`, `alm-byline`, `rule-double-clean`, `rule-triple`, `rule-printer`, `fleuron`, `frame-double`, `frame-bracket`, `col-rules`, `initial`, paper-grain `body::before`, almanach prose `§` bullets and Roman-numeral lists.
- **Keep but adapt:** `prose` class for article body — strip Almanach decorations, keep responsive typography for headings, paragraphs, links, blockquotes, tables. Use Inter Tight + Spectral italic for prose H1/H2/H3, gules-bottom-border on H2 and the `border-bottom: 1px solid currentColor` style for prose links.

**Verification:**
- `composer dev` → visit `/`, `/mairie`, `/contact`. Header and footer match `ext/jtngn/site/index.html` rendered at desktop (chrome only — page bodies are still Almanach until phases 2–9).
- View source: `<head>` has Inter Tight + Spectral Google Fonts link, no Bodoni / Newsreader / IBM Plex.
- Inspect: utilities `bg-paper`, `text-ink-mute`, `border-rule`, `text-gules` resolve.
- Browser console: no 404s for fonts or images.

**Commit:** `Phase 1 — replace Almanach tokens and chrome with v3 heraldic system`

---

### Phase 2 · Home page

**Goal:** Rewrite `home.antlers.html` to match `ext/jtngn/site/index.html` — hero + alert + mairie hours card + à-la-une overlay + news row + démarches teaser.

**Source:** `ext/jtngn/site/index.html` (Hero, NewsRow, DemarchesTeaser components).

**Replaces:** `resources/views/home.antlers.html` (the 595-line Almanach version).

**Files touched:**
- `resources/views/home.antlers.html` (rewrite)
- `resources/blueprints/collections/pages/home.yaml` (extend with `featured_article` and `opening_hours_grid` fields)
- `content/collections/pages/home.md` (add featured_article entry, structured opening_hours_grid)

**Implementation notes:**

- Hero is a 60/40 split: `grid grid-cols-1 lg:grid-cols-[3fr_2fr] min-h-[660px] border-b border-rule`.
- **Left column** (`padding: 44px 44px 36px 56px; display: flex; flex-direction: column; gap: 26px`) contains four blocks:
  1. Eyebrow (gules: 16px×1px rule + "Sundgau · Pays des étangs" 11/700/0.18em uppercase) + H1 + lead.
  2. H1: `Mairie, démarches, {Spectral italic gules}vie du village{/Spectral}.` Inter Tight 54/600 lh-1.0 letter-spacing -0.028em max-width 16ch. Spectral accent at 60px.
  3. Lead paragraph: 17/lh-1.5 text-ink-soft max-width 54ch.
  4. **Alert card** — only render if `alert_text` is set on home blueprint. White bg, 1px rule border, 3px gules left border, padding `16px 20px`, grid `auto 1fr auto`. Pill tag "Alerte" (10px / 700 / 0.14em uppercase / gules / 1px gules border / padding 4×8). Body: 16/lh-1.4 with the gules-coloured "accès limité" emphasis. Right link "Détails →" 13/500 ink with bottom-border.
  5. **Mairie hours card** — white bg, 1px rule, padding `22px 24px`. Top row: "Mairie de Jettingen" eyebrow (gules) + "Ouverte aujourd'hui · 14h–17h" status with red dot. Middle row: 4-col grid (Lun / Mar / Jeu / Ven) — today highlighted (eyebrow gules, value Inter Tight 19/600). Border-left on cols 2-4 (`rule-soft`). Bottom row: phone (Inter Tight 17/600) + address inline + "Contacter la mairie →" link.
- **Right column** is the photo (`fountain.jpg`) at `width: 100%; height: 100%; object-fit: cover; object-position: 45% 50%`.
  - Subtle gradient overlay left edge `linear-gradient(to right, paper33, transparent 16%, transparent)`.
  - Photo caption bottom-left: white-ish text, "Fontaine communale, place de l'Église" Spectral italic 14 + "cliché R. Schmitt · printemps 2025" 12 secondary.
  - "À la une" overlay top-right: white card, max-width 320, `border-top: 3px solid gules`, padding `20px 22px 18px`. Eyebrow "À la une · 26 mars" + headline (with Spectral italic word) + 2-line lead + "Lire l'article →" link.
- **News row** (`<section padding: 56px 56px 16px>`): 3-col grid pulling from `articles` collection, latest 3, sort `date:desc`. H2 "{Spectral italic gules}Actualités{/} du village" Inter Tight 28/600. "Toutes les actualités →" right. Each card: kicker (category eyebrow + date) / H3 22/600 / lead / "Lire →".
- **Démarches teaser** (`<section padding: 40px 56px 56px; bg-paper-warm; border-top: 1px solid rule>`): H2 "{Spectral italic gules}Démarches{/} en ligne". 4-col grid of category cards. Until Phase 4, hardcode with TODO comment ("État civil", "Identité", "Urbanisme", "Famille"). After Phase 4, switch to query the `demarches` collection grouped by category.
- **Drop completely:** all the JS at the bottom of the Almanach home (saints calendar, ephemerides week list).

**Decision needed during Phase 2:**
- **Opening hours format.** The current `site_settings:opening_hours` is a multi-line string. The Mairie hours card needs structured day/hours pairs. Option A: parse the string in template (fragile). Option B: add a structured `opening_hours_grid` replicator/grid field on `site_settings` blueprint and populate from existing data. **Recommend B.** Keep multi-line `opening_hours` for back-compat or delete after migration.
- **Featured article.** The à-la-une overlay shows ONE article. Add a `featured_article` (entry relation) field on the home blueprint, fall back to latest article if unset.

**Verification:**
- `composer dev` → `/` matches `ext/jtngn/site/index.html` rendered at desktop.
- Alert card disappears when `alert_text` is empty.
- News row reflects actual articles in `content/collections/articles/`.
- À-la-une overlay shows the featured article (or latest if none flagged).
- Today's day is highlighted in the hours grid (test by changing system clock or mock).

**Commit:** `Phase 2 — rewrite home with v3 hero, alert card, mairie hours, news row, démarches teaser`

---

### Phase 3 · /mairie + 3 new collections

**Goal:** Create 3 new collections (elus, services_municipaux, conseil_meetings) with blueprints and seed content; rewrite `mairie.antlers.html`.

**Source:** `ext/jtngn/site/mairie.html` (PageHeader, ElusSection, ConseilMunicipal, ServicesContact components).

**Replaces:** `resources/views/mairie.antlers.html`.

**Files touched:**
- `resources/blueprints/collections/elus/elu.yaml` (new)
- `resources/blueprints/collections/services_municipaux/service.yaml` (new)
- `resources/blueprints/collections/conseil_meetings/meeting.yaml` (new)
- `content/collections/elus/*.md` (5 entries seeded)
- `content/collections/services_municipaux/*.md` (5 entries seeded)
- `content/collections/conseil_meetings/*.md` (4 entries seeded)
- `resources/blueprints/collections/pages/mairie.yaml` (extend with permanence_text)
- `resources/views/mairie.antlers.html` (rewrite)

**Seed data from design:**

Élus:
- Marie-Anne Burger — Maire — depuis mai 2020 — accent #c8b48a
- Pascal Schmitt — 1er adjoint — Travaux & voirie — accent #b8c4ae
- Catherine Walch — 2e adjointe — Affaires scolaires — accent #c8a8a0
- Jean-Luc Hartmann — 3e adjoint — Finances & budget — accent #a8b4c0
- Sylvie Meyer — 4e adjointe — Vie associative — accent #bcb09a

Services:
- Secrétariat de mairie — Marie Stehlin — secretariat@jettingen.fr
- État civil & élections — Anne Risler — etat-civil@jettingen.fr
- Urbanisme — Bernard Klein — urbanisme@jettingen.fr
- Comptabilité & régie — Hélène Ott — comptabilite@jettingen.fr
- Services techniques — Équipe de 4 agents — technique@jettingen.fr

Conseil meetings:
- 8 avril 2026 — Budget primitif 2026 · voirie rue des Vergers — à venir
- 11 février 2026 — Compte administratif 2025 · subventions associations — publié
- 10 décembre 2025 — Délibération PLUi · taxe d'aménagement — publié
- 15 octobre 2025 — Plan pluriannuel d'investissement — publié

**Implementation notes:**

- **Page header:** breadcrumb (Accueil / Mairie) + H1 "La {Spectral italic gules}mairie{/} de Jettingen." + lead from new `permanence_text` field. Padding `44px 56px 36px`.
- **Élus section:** eyebrow "Vos élus" + H2 "Le Maire et les adjoints". Maire as feature card (full width, 28×32 padding, grid `auto 1fr auto` with avatar / name+role+since+permanence body / "Prendre rendez-vous →" link). Adjoints below as 2×2 grid of smaller cards (`gap: 24`, padding `20×24`, grid `auto 1fr` avatar+text).
- **Avatar fallback:** square (96×96 for Maire, 96×96 for adjoints), `accent_color` background, initials in Spectral italic 32 with color `rgba(26,29,26,0.62)`. If `photo` field is set, render `<img>` instead.
- **Conseil municipal:** eyebrow + H2 "{Spectral italic gules}Conseil{/} municipal" + "Tous les compte-rendus →" right. Each row grid `180px 1fr auto auto`: date Spectral italic 18 / title 16 / status pill (à venir gules-bordered, publié rule-bordered ink-mute) / link "Ordre du jour →" or "Compte-rendu →" depending on status. Sort `date:desc`. Show 4 latest.
- **Services + contact:** 2-col `3fr 2fr` on `bg-paper-warm`. Left: services list, each row `1fr 1fr 1fr` (service name 15/600 / agent Spectral italic 14 / email gules link). Right: contact sidebar card (`border-top: 3px solid gules`, padding `28×30`) with eyebrow + phone (22/600) + email link + address + hours grid + "Prendre rendez-vous →" gules CTA.
- The current `mairie.md` markdown body has a bullet list of "Services disponibles". Move that content to **Phase 4 (/demarches)**; here, replace with `permanence_text` field + intro.

**Verification:**
- `/mairie` matches design.
- Edit Marie-Anne Burger entry in CP → name change reflects on page.
- Click "Prendre rendez-vous →" → routes to `/contact`.
- Add a 5th adjoint or remove one in CP → grid adjusts.
- Conseil row link text correctly switches by status.

**Commit:** `Phase 3 — rewrite /mairie with new elus, services, conseil collections`

---

### Phase 4 · /demarches (new page + collection + taxonomy + Alpine search)

**Goal:** New page, new collection, new taxonomy, ~25 démarches seeded, Alpine.js client-side search filter.

**Source:** `ext/jtngn/site/demarches.html` (PageHeader, CategoryGrid, HelpStrip components).

**Replaces:** nothing (new page); the services bullet list currently in `/mairie` markdown moves here.

**Files touched:**
- `resources/blueprints/collections/demarches/demarche.yaml` (new)
- `resources/taxonomies/demarche_categories.yaml` (new)
- `content/taxonomies/demarche_categories/*.md` (6 categories)
- `content/collections/demarches/*.md` (~25 entries seeded)
- `content/collections/pages/demarches.md` (new page)
- `resources/blueprints/collections/pages/demarches.yaml` (new — fields: title, intro, search_placeholder)
- `resources/views/demarches.antlers.html` (new)

**Seed data:** see `ext/jtngn/site/demarches.html` lines 84-145 for the 6 categories × ~25 démarches with channel labels.

**Implementation notes:**

- **Page header:** breadcrumb + H1 "Vos {Spectral italic gules}démarches{/}, simplifiées." (62px Spectral on "démarches", 56 elsewhere) + lead in 2-col layout right side. Below: white search bar (1px rule, padding `14×20`) with eyebrow "Recherche" gules + `<input>` placeholder "Carte d'identité, mariage, permis de construire…" + "ou parcourez par catégorie ↓" Spectral italic right.
- **Category grid:** 3-col, gap 24. Each card: white bg / 1px rule / padding `24×26`. Eyebrow (gules, category title) + Spectral italic description (14 ink-soft) + bordered link list. Each list item: grid `1fr auto auto` (label / channel pill / arrow). Channel display: `en ligne` → gules Inter Tight uppercase 10; `en mairie` → ink-mute Spectral italic; `rendez-vous` → ink-mute Spectral italic.
- **Alpine search:** wrap the grid in `x-data="{ q: '' }"`. Bind input `x-model="q"`. Each démarche `<a>` gets `x-show="q === '' || $el.dataset.search.toLowerCase().includes(q.toLowerCase())"`. Set `data-search="{{ title }} {{ category:title }}"` on each link. Hide whole category cards if all their démarches are hidden (use a computed flag or `x-show` on parent based on all-children-hidden).
- **Help strip:** `bg-paper-warm`, `border-top: 1px solid rule`, padding `40 56`, 3-col grid. Three blocks: "Vous ne trouvez pas ?" (mairie phone) / "France Services Altkirch" / "Aide numérique". Title 16/600, body 14/lh-1.55 ink-soft, action link gules (or ink for mairie phone).
- **Footer behaviour:** pass a flag through layout so the footer partial omits the "Démarches courantes" band on this page (it would be redundant). Convention: in `demarches.antlers.html`, set `{{ hide_demarches_band = true }}`; the footer partial reads it.

**Verification:**
- `/demarches` matches design.
- Type "carte" in search → filters list to "Carte d'identité (CNI)" and similar; non-matching categories collapse.
- Footer doesn't show duplicated "Démarches courantes" band on this page; still shows on others.
- Add a démarche in CP → reflects without rebuild.

**Commit:** `Phase 4 — add /demarches with new collection, taxonomy, Alpine search`

---

### Phase 5 · /vie-locale (rename + redesign + 301)

**Goal:** Rename slug, redesign template, 301-redirect old URL.

**Source:** `ext/jtngn/site/vie-locale.html` (PageHero, Sections — 4 cards in 2×2 grid).

**Replaces:**
- `resources/views/vie.antlers.html` → renamed to `resources/views/vie-locale.antlers.html`
- `content/collections/pages/vie-quotidienne.md` → renamed to `vie-locale.md`

**Files touched:**
- `content/collections/pages/vie-quotidienne.md` (rename to `vie-locale.md`)
- `resources/views/vie.antlers.html` (rename to `vie-locale.antlers.html`)
- `resources/blueprints/collections/pages/vie.yaml` (rename to `vie-locale.yaml`, extend with structured sections)
- `bootstrap/app.php` or `routes/web.php` (add 301 redirect)

**Implementation notes:**

- Slug rename: change filename `vie-quotidienne.md` → `vie-locale.md`. Front-matter `slug` field can be unset (filename-derived) or set explicitly to `vie-locale`. Update `template: vie` → `template: vie-locale`.
- Blueprint extension: add a `sections` replicator with 4 sets (each set: `title`, `description` (Spectral italic body), `items` list of links). Pre-fill with the design's 4 sections (Associations / Écoles / Équipements / Lieux de culte) and their bullet items.
- 301 redirect: in Statamic 6 prefer adding to `routes/web.php` BEFORE Statamic catches: `Route::redirect('/vie-quotidienne', '/vie-locale', 301);`. Or use Statamic's redirect mechanism (`config/statamic/system.php` or a redirect entry). Verify Statamic 6 documentation; the Laravel route is universal and unambiguous.
- **Page hero:** 2-col `1.2fr 1fr`, no border-bottom on right side (photo flush). Left: breadcrumb + H1 "La {Spectral italic gules}vie{/} à Jettingen." + lead. Right: `fountain.jpg` (or substitute photo if available) `object-fit: cover; object-position: 45% 50%`.
- **Sections grid:** 2-col, gap 32. Each card: white bg / 1px rule / padding `26×28`. Eyebrow (gules) + Spectral italic description + bordered link list (each row: label flex-1 / arrow ink-mute right).

**Verification:**
- `/vie-locale` matches design.
- `/vie-quotidienne` → 301 → `/vie-locale` (test with `curl -I` or browser inspector).
- Nav active state highlights "Vie locale" on the new URL.
- Edit a section title in CP → reflects.

**Commit:** `Phase 5 — rename /vie-quotidienne to /vie-locale, redesign, add 301 redirect`

---

### Phase 6 · /agenda (new page + events collection + taxonomy + Alpine filter)

**Goal:** New `events` collection, new `event_categories` taxonomy, new `/agenda` page with Alpine.js category filter.

**Source:** `ext/jtngn/site/agenda.html` (PageHero, FilterBar, EventRow components, EVENTS array, CATS color map).

**Replaces:** nothing (new).

**Files touched:**
- `resources/blueprints/collections/events/event.yaml` (new)
- `resources/taxonomies/event_categories.yaml` (new)
- `content/taxonomies/event_categories/*.md` (6 categories with assigned color)
- `content/collections/events/*.md` (7 entries seeded)
- `content/collections/pages/agenda.md` (new page)
- `resources/blueprints/collections/pages/agenda.yaml` (new — title, intro, ical_url)
- `resources/views/agenda.antlers.html` (new)

**Seed data** (from `ext/jtngn/site/agenda.html` lines 31-39):
- 12 nov, mardi, 20h00, Conseil municipal, Salle du Conseil · Mairie, Conseil
- 16 nov, samedi, 9h–17h, Marché de l'Avent, Place de l'Église, Festif
- 23 nov, samedi, 10h00, Don du sang, Salle polyvalente, Solidarité
- 30 nov, samedi, 14h00, Plantation au verger communal, Verger école, Environnement
- 06 déc, vendredi, 18h00, Saint-Nicolas, Cour de l'école, Festif
- 14 déc, samedi, 20h30, Concert de Noël, Église Saint-Maurice, Culture
- 10 jan, vendredi, 19h00, Vœux du Maire, Salle polyvalente, Mairie

Plus their `body` paragraphs from the same source.

**Category color map** (taxonomy entries can carry a `color` field):
- Conseil → `#1a1d1a` (ink)
- Festif → `#a8202a` (gules)
- Solidarité → `#7a8077` (ink-mute)
- Environnement → `#3f4540` (ink-soft)
- Culture → `#a8202a` (gules)
- Mairie → `#1a1d1a` (ink)

**Implementation notes:**

- **Page hero:** 2-col `1.4fr 1fr` aligned `end`, gap 48. Left: breadcrumb + H1 "Saison {Spectral italic gules}2025–2026{/}". Right: lead body + "agenda@jettingen.fr" inline gules link.
- **Filter bar:** padding `20 56`, border-bottom rule, flex row with eyebrow "Filtrer" + 7 buttons (Tout, Conseil, Festif, Solidarité, Environnement, Culture, Mairie). Active button: ink bg, paper text, 1px ink border. Inactive: transparent bg, ink-soft text, 1px rule border. No border-radius. Right of bar: "S'abonner au flux iCal →" (stub `<a href="#">` with TODO comment).
- **Event row:** grid `120px 1fr 200px`, padding `32 56`, border-bottom rule. Left: date block — D Spectral italic 56 / month uppercase / weekday (12 ink-mute). Center: category pill (uppercase 10/700/0.14em with bottom-border 2px in cat color) + H2 26/600 + body lead 15/lh-1.5 max-width 62ch. Right: time bold ink + place + "Ajouter au calendrier →" gules link.
- **Alpine filter:** wrap `<div>` (or `<main>`) in `x-data="{ filter: 'tout' }"`. Each button: `:class="filter === 'tout' ? activeClasses : inactiveClasses"` and `@click="filter = 'tout'"`. Each event row: `x-show="filter === 'tout' || filter === '{{ category:slug }}'"`.
- **Sort:** events by `date:asc`, with optional `published: true` filter. Show all (no pagination needed for 7 events; revisit if it grows).

**Verification:**
- `/agenda` matches design.
- Click "Festif" filter → only festive events shown (Marché de l'Avent, Saint-Nicolas).
- Add an event in CP → reflects.
- "Ajouter au calendrier →" link is visibly stubbed (Phase post-launch TODO).
- iCal "S'abonner →" link is visibly stubbed.

**Commit:** `Phase 6 — add /agenda with events collection, taxonomy, Alpine filter`

---

### Phase 7 · /actualites index + article single redesign

**Goal:** Redesign existing news listing and single-article view to match v3 system. Article single is a design gap — extrapolate from the system.

**Source:**
- News index: derive from home page's NewsRow component (`ext/jtngn/site/index.html` lines 186-234).
- Article single: extrapolate. No prototype exists. Use the page-header pattern from `mairie.html`/`vie-locale.html` + a single-column prose body + related articles using the news-row card pattern.

**Replaces:**
- `resources/views/actualites.antlers.html`
- `resources/views/articles/show.antlers.html`

**Files touched:**
- `resources/views/actualites.antlers.html` (rewrite)
- `resources/views/articles/show.antlers.html` (rewrite)
- `resources/blueprints/collections/articles/article.yaml` (verify fields: title, date, category, cover_image, lead, content)

**Implementation notes:**

- **News index page header:** breadcrumb + H1 "{Spectral italic gules}Actualités{/} du village." + lead "Toutes les dépêches de la commune, classées du plus récent au plus ancien."
- **Index grid:** 3-col, gap 36, padding `56 56 16`. Each card: kicker (category eyebrow + date · separated) / H3 22/600 with hover gules / lead 14/lh-1.55 / "Lire →" link. Pull `articles` collection sorted `date:desc`, paginate at 12.
- **Pagination:** centered, "← Précédent · 1 / 3 · Suivant →" pattern. Inter Tight 13/500.
- **Article single page header:** breadcrumb (Accueil / Actualités / [title]) + category eyebrow + date inline · separator + H1 (plain — no Spectral italic auto-injection because it would mangle titles; use article's title as-is). Lead from `lead` field.
- **Cover image:** full-width below header, `max-height: 480px`, `object-fit: cover`. Use Glide: `{{ glide:cover_image width="1400" height="600" fit="crop" }}`.
- **Prose:** single-column at max-width 72ch (Inter Tight 18/lh-1.6, ink). H2: Inter Tight 28/600 with bottom-border 1px rule, mt-12 mb-4. H3: Inter Tight 22/600. Links: `border-bottom: 1px solid gules` not `text-decoration`. Strong: ink 600 (no rubric-soft highlight from Almanach).
- **Related articles:** below prose, `border-top: 1px solid rule`, padding-top 56, eyebrow "À lire également" + 3-card row (excluding current article) using news-row card pattern.

**Verification:**
- `/actualites` shows full grid with pagination.
- Click an article → article single displays correctly.
- Breadcrumb back to /actualites and / works.
- Related articles never include the current one.
- Glide image renders at correct size.

**Commit:** `Phase 7 — redesign /actualites index and article single to v3 system`

---

### Phase 8 · /contact (form split + map SVG + sidebar)

**Goal:** Rewrite contact page, split form `name` field into `prenom` + `nom`, embed plan d'accès SVG.

**Source:** `ext/jtngn/site/contact.html` (PageHero, ContactForm, ContactSidebar, MapBlock components).

**Replaces:**
- `resources/views/contact.antlers.html`
- `resources/forms/contact.yaml` (split name → prenom + nom)

**Files touched:**
- `resources/forms/contact.yaml` (update fields)
- `resources/views/contact.antlers.html` (rewrite)
- `resources/blueprints/forms/contact.yaml` (if exists, sync)

**Implementation notes:**

- **Form YAML:** split `name` into `prenom` and `nom` (both required). Validation: `required|string|max:80` each. The honeypot `website` field stays. Consider: success/error message strings stay French.
- **Page header:** breadcrumb + H1 "Nous {Spectral italic gules}écrire.{/}" + lead with inline link to /demarches for état civil démarches.
- **Layout:** 2-col `1fr 320px`, padding `48 56`, gap 40. Left form, right sidebar.
- **Form** — white bg / 1px rule / padding `32 36`. Top: eyebrow "Formulaire de contact" gules + H2 "Adresser un message à la mairie".
  - 2-col grid for prenom + nom.
  - 2-col grid for courriel + telephone (telephone marked facultatif in label).
  - Single-col select sujet (options: État civil, Urbanisme, Voirie / signalement, Vie associative, Location de salle, Autre).
  - Single-col textarea message (rows=7, min-height 160, vertical resize).
  - RGPD checkbox label with explanatory text (15px ink-soft).
  - Submit button bottom-right: gules bg / paper text / uppercase 14/600/0.04em / no border-radius.
  - Use Statamic `{{ form:create handle="contact" }}` ... `{{ /form:create }}` tag and proper `{{ field }}` rendering. Style fields with utility classes.
  - Form input style: `padding: 12px 14px; font-size: 15; border: 1px solid rule; background: white; border-radius: 0`. Focus: `outline: 2px solid gules; outline-offset: -2px`.
  - Field label style: 11/600/0.14em uppercase ink-mute (matches design).
- **Sidebar** — 3 stacked ContactCards (gap 20).
  - "Mairie" — `border-top: 3px solid gules`, eyebrow gules. Lines: address, phone, email, hours summary.
  - "Urgences" — eyebrow ink-mute. Lines: astreinte élus 06 12 34 56 78 (soir, week-end, jours fériés), Pompiers : 18 · SAMU : 15.
  - "Services" — eyebrow ink-mute. Lines: Périscolaire 03 89 07 75 36, École 03 89 07 75 37, CC Sundgau 03 89 08 36 20.
- **Plan d'accès:** below the form section, full-width section (`border-top: 1px solid rule`, padding `56 56 64`), 2-col `1fr 360px`. Left: SVG map block in `bg-paper-warm` framed box. Right: directional copy ("Au cœur du village, place de l'Église") with H3 + paragraphs about access from Altkirch / Bâle / Mulhouse.
- **Map SVG:** copy verbatim from `contact.html` lines 212-265. Inline in template (50 lines, readable). Don't extract to a partial — it's contact-specific.
- **Address mismatch flag:** the design uses "1 place de l'Église, 68130 Jettingen" but `site_settings:address` is "1, rue de la Mairie, 68130 Jettingen". **Use `site_settings:address`** as the source of truth (real). Update the design's hardcoded "1 place de l'Église" references in the contact sidebar and map labels to match. Optionally ask the user during this phase which is correct.

**Verification:**
- `/contact` matches design.
- Submit form with valid data → success state.
- Submit empty → required-field validation errors render in French.
- Plan d'accès SVG renders cleanly.
- Phone tel: links work on mobile (Phase 10 will verify).

**Commit:** `Phase 8 — redesign /contact with split name field, sidebar, plan d'accès`

---

### Phase 9 · /commune redesign + 404

**Goal:** Redesign `/commune` page and 404 page to v3 system.

**Source:** Extrapolate. No prototype exists for either page. Use page-header pattern + single-column prose + chiffres-clés sidebar card.

**Replaces:**
- `resources/views/commune.antlers.html`
- `resources/views/errors/404.antlers.html`

**Files touched:**
- `resources/views/commune.antlers.html` (rewrite)
- `resources/views/errors/404.antlers.html` (rewrite)
- `resources/blueprints/collections/pages/commune.yaml` (verify subtitle, content, optional chiffres_cles fields)
- `content/navigation/main_nav.yaml` (add commune to nav between Démarches and Vie locale, if not auto-derived)

**Implementation notes:**

- **`/commune`:**
  - Page header: breadcrumb (Accueil / La Commune) + H1 "La {Spectral italic gules}commune{/} de Jettingen." + lead from `subtitle` field.
  - Body: 2-col layout `1fr 320px` on desktop. Left: single-column prose at max-width 72ch with H2 sections (Histoire, Patrimoine, Cadre de vie, Vie associative). Right: sticky sidebar `Chiffres clés` card (white bg, 1px rule, `border-top: 3px solid gules`, padding `28 30`). Inside: eyebrow "Chiffres clés" + 7 key/value rows (`Habitants 2 163` / `Superficie 6,12 km²` / `Altitude 403 m` / `Fondée en 1274` / `INSEE 68 168` / `Intercommunalité CC Sundgau` / `Patron Saint Léger`). Pull from `site_settings` where possible.
  - Existing markdown body content (Histoire, Patrimoine, Cadre de vie, Vie associative et culturelle) renders as the prose body — preserve every word.
- **404:**
  - Layout: same chrome (header + footer). Main content centered.
  - Page header (no breadcrumb): H1 "Page {Spectral italic gules}introuvable{/}." + lead "Cette page n'existe pas — peut-être l'avez-vous mal tapée, ou la page a-t-elle été déplacée."
  - Quick links section: eyebrow "Retrouvez votre chemin" + 4 cards or links (Accueil, Mairie, Démarches, Contact). Pattern: horizontal grid of 4 simple link cards.
  - Optional: search input (Alpine state) that searches across pages — defer to post-launch.
  - Bottom: "← Retour à l'accueil" gules link.
- **Nav update:** ensure "La Commune" appears as 4th item between Démarches and Vie locale. If `main_nav` is auto-derived from `pages` collection, the order field on `commune.md` controls this. Set `order: 4` (or use the CP nav editor).

**Verification:**
- `/commune` matches v3 system, all content from current `commune.md` markdown body preserved (every paragraph and bullet).
- Visit `/this-page-does-not-exist` → 404 page renders correctly with chrome and quick links.
- Nav active state highlights "La Commune".

**Commit:** `Phase 9 — redesign /commune and 404 page to v3 system`

---

### Phase 10 · Mobile responsive sweep

**Goal:** All pages work mobile-first across 390 / 768 / 1024 / 1440 breakpoints. Single sweep, conservative defaults.

**Source:** Design judgment, no mobile mocks. Conservative responsive translations of the desktop layouts from previous phases.

**Replaces:** nothing (additive Tailwind responsive utilities applied to all v3 templates).

**Files touched:** all `resources/views/*.antlers.html` and partials, `resources/css/site.css`, `resources/js/site.js` (hamburger toggle).

**Implementation notes:**

- **Header (`partials/header.antlers.html`):**
  - At ≥1024 (`lg:`), unchanged.
  - At <1024, replace nav with a hamburger button (right side, `aria-controls` pointing to mobile panel).
  - Mobile panel: full-width slide-down or full-screen overlay containing nav items in vertical list (each `padding: 16 20`, `border-bottom: 1px solid rule-soft`). Use Alpine: `x-data="{ open: false }"` on header root, `@click` on button toggles, `x-show` + `x-transition` on panel.
  - At <768 (`md:`), hide *Geltige* italic and "commune du Sundgau" microcopy. Keep blason + "Jettingen" wordmark.
- **Page padding:** `56px` desktop → `20px` mobile (`md:px-14 px-5` pattern, or use a CSS variable `--page-padding`).
- **Heroes (home, mairie, demarches, vie-locale, agenda, contact, commune):** 2-col grids stack to 1-col at <1024. Photo moves below text. H1 sizes `text-3xl md:text-5xl lg:text-6xl` (Tailwind: 30 / 48 / 60). Spectral accent scaled accordingly (+6px relative).
- **Card grids:**
  - News row (3 cards): `grid-cols-1 md:grid-cols-2 lg:grid-cols-3`.
  - Démarches teaser (4 cards): `grid-cols-1 md:grid-cols-2 lg:grid-cols-4`.
  - Démarches category grid (6 cards): `grid-cols-1 md:grid-cols-2 lg:grid-cols-3`.
  - Vie locale sections (4 cards): `grid-cols-1 lg:grid-cols-2`.
  - Mairie adjoints (4 cards): `grid-cols-1 md:grid-cols-2`.
- **Hours grid (home):** 4 cols → 2 cols at <768.
- **Conseil meetings rows (mairie):** at <768, stack date/title/status/link vertically.
- **Event rows (agenda):** at <768, stack date/body/right column vertically. Date block keeps the big "12 / Nov" but smaller (Spectral italic 36 instead of 56).
- **Filter bar (agenda) and search bar (demarches):** allow horizontal scroll on mobile (`overflow-x-auto`) so all category buttons stay reachable without wrapping.
- **Footer "Démarches courantes" band:** at <768, collapse to vertical list (1 col).
- **Footer 4-col:** `grid-cols-1 md:grid-cols-2 lg:grid-cols-4`.
- **Tap targets:** all interactive elements `min-height: 44px` on mobile. Most already pass; check buttons in filter bar and pagination.
- **Form** (contact): 2-col field rows collapse to 1-col at <768. Submit button full-width on mobile.
- **Plan d'accès:** SVG keeps aspect ratio with `width: 100%; height: auto`; right copy column moves below.

**Test breakpoints:**
- 390 (iPhone 14 portrait)
- 768 (iPad portrait)
- 1024 (iPad landscape)
- 1440 (desktop reference)

**Verification:**
- All pages: no horizontal scroll on 390px viewport (Chrome DevTools mobile preview).
- Header nav reachable via hamburger on <1024.
- All forms still usable on mobile (form fields full-width, submit button visible without scroll on common content).
- Lighthouse mobile score: ≥90 performance, ≥95 accessibility.

**Commit:** `Phase 10 — mobile responsive sweep across all v3 pages`

---

### Phase 11 · Cleanup, dead-asset removal, deploy check

**Goal:** Remove all v1/v2 leftovers, verify build/test/deploy paths.

**Files to delete:**
- `public/img/almanach-ornament.svg`
- `public/img/carp-vignette.svg`
- `public/img/compass-rose.svg`
- `public/img/fleuron.svg`
- `public/img/star-divider.svg`
- `public/img/sundgau-crest.svg`
- `public/img/sundgau-landscape.svg`

(Verify `public/img/articles/` contents — keep what `content/collections/articles/*.md` references.)

**CSS dead code:** any leftover Almanach utilities in `resources/css/site.css` (`alm-*`, `frame-*`, `rule-printer`, `rule-triple`, `rule-double-clean`, `fleuron`, `initial`, `col-rules`, paper-grain `body::before` if not already removed in Phase 1, almanach-specific `prose` decorations). If Phase 1 was clean, this should be a no-op verification.

**Doc updates:**
- `CLAUDE.md`: rewrite "Design state" section. Remove the "v2 Almanach unreadable" framing. Document v3: heraldic palette, Inter Tight + Spectral, sitemap with /demarches and /agenda, tri-lang switcher dropped.
- `CLAUDE.md`: update Architecture section's view list (add demarches, agenda; rename vie → vie-locale).
- `CLAUDE.md`: update Design System section (palette table, type, signature patterns).
- `.design/REDESIGN.md`: mark all phases done; add final commit SHAs.

**Deploy verification (do not push without user approval):**
- `npm run build` — succeeds, `public/build/` populated.
- `composer test` — green.
- `./vendor/bin/pint` — clean.
- Manual smoke: `composer dev` → visit each page (`/`, `/mairie`, `/demarches`, `/commune`, `/vie-locale`, `/agenda`, `/actualites`, `/contact`, `/this-doesnt-exist`) at desktop and mobile breakpoints.
- Check Railway env vars are still satisfied (`APP_URL`); no new env requirements introduced.
- Verify `bootstrap/app.php` `trustProxies(at: '*')` is intact.
- Optional: deploy v3 branch to a Railway preview environment for live verification.

**Open PR (do not merge without user approval):**
- PR `feature/redesign-v3` → `main` with summary referencing `.design/REDESIGN.md` and the 12 phase commits.
- Comment on PR #2 (Almanach) that it's superseded by v3 PR; user closes manually.

**Commit:** `Phase 11 — cleanup v1/v2 assets, update CLAUDE.md, prep for deploy`

---

## Known risks

- **Spectral italic at small sizes** can break readability on mobile. Pin minimum 24px; fall back to Inter italic for body italics where Spectral is too thin.
- **Pure white cards on warm paper** depend on photo desaturation matching the prototype's tone. If `fountain.jpg` is too saturated, cards will look dirty — apply Glide treatment (`grayscale=15&contrast=110`) or CSS filter on the photo.
- **Heraldic-red usage** is broader than the original "alerts only" rule. Accepted because gules is a coherent brand color here. The active alert is differentiated by left border + "Alerte" pill tag.
- **No mobile mocks** — Phase 10 is design judgment, not translation. Conservative defaults: stack heroes, collapse grids, scale H1s 62→36, hamburger nav.
- **Slug rename `/vie-quotidienne` → `/vie-locale`** — only one in-repo reference (in `home.antlers.html`, being rewritten Phase 2). External inbound links handled by 301 redirect (Phase 5).
- **Form-field rename** (`name` → `prenom`+`nom`) — stateless contact form; no migration concern.
- **Statamic 6 + Tailwind 4 + Vite 7** — pin behaviour: confirm `@theme` block CSS variables still produce utility classes named after the token (e.g. `--color-paper` → `bg-paper`). If Tailwind 4 changes utility derivation between minor versions, lock the version in `package.json`.
- **Address discrepancy** — design uses "1 place de l'Église"; `site_settings.yaml` has "1, rue de la Mairie". Use `site_settings` as source of truth (real); update design's hardcoded copy in Phase 8.
- **Nav width at 1440px** — 8 nav items + lang switcher (now removed) + wordmark. Without lang switcher there's room, but verify in Phase 1; if cramped, drop "Actualités" from primary and link from home + footer.

---

## Backlog / deferred work

Items intentionally pushed past v3 launch. Not blocking the redesign merge — pick up after Phase 11 ships.

### From Phase 6 (`/agenda`)

- **iCal subscription feed.** The "S'abonner au flux iCal →" link in the filter bar currently points at `#`. Wire a route that returns `text/calendar` from the `events` collection, then set `ical_url` on `content/collections/pages/agenda.md`. Anchored on decision #8 ("Defer. Stub the link, implement post-launch.").
- **Per-event ICS download.** "Ajouter au calendrier →" on each event row is also `href="#"`. Likely a controller route emitting a single `VEVENT` keyed by entry id, or a generated static `.ics` per entry.
- **Refresh seed dates before deploy.** The 7 seeded events span Nov 2025 → Jan 2026 — all in the past relative to today (2026-05-02). Replace with the actual upcoming season's events before going live, and update `season_label` on the agenda page entry to match (currently `2025–2026`).
- **Pagination.** None today — 7 entries fit comfortably. Revisit if `events` grows past ~20.

### Open across phases

- **PR #2 (Almanach) closure.** Already noted in Phase 11 — leave open until v3 ships, then comment "superseded by v3 PR" and close.

---

## Working agreements

- **One atomic commit per phase.** Don't bundle multiple phases. Don't split a phase across multiple commits unless the phase is verifiably broken into independent steps that each pass `composer dev` smoke.
- **Commit message format:** `Phase N — <imperative summary>` (e.g., `Phase 3 — rewrite /mairie with new elus, services, conseil collections`). Body explains *what* changed and *why* in plain prose.
- **Co-Authored-By line** at the end of each commit message: `Co-Authored-By: Claude <noreply@anthropic.com>` (or whichever current Claude model is used).
- **Update tracker** in this doc as part of each phase commit. Mark the row `done` and add the SHA (will be the new commit's SHA — easiest is to commit the doc update with the next phase, OR amend immediately after the phase commit, OR live with a tiny one-commit lag).
- **`ext/` stays untracked.** Never `git add ext/`.
- **Don't merge to `main`** until the user explicitly approves after Phase 11.
- **Don't push without user approval.** Local commits are fine; pushing the branch up is the user's call.
- **Don't run destructive git commands** without user authorization (no `--force`, no `reset --hard`, no `branch -D`).
- **Question over guessing.** If a decision in `## Decisions` doesn't fit a phase situation, surface to the user with the chosen option spelled out, don't reinterpret silently.
- **Skip hooks: never** (`--no-verify`). If Pint or a hook fails, fix the underlying issue.

---

## Resuming work in a future session

1. Read this doc top to bottom.
2. `git checkout feature/redesign-v3` and `git status` to confirm clean tree.
3. Find the next phase with `pending` status in [Phase tracker](#phase-tracker).
4. Open the phase recipe in [Phase recipes](#phase-recipes).
5. Read the design source (`ext/jtngn/site/<page>.html`) and the current Antlers template (`resources/views/<file>`).
6. Implement, run `composer dev` to verify, commit per [Working agreements](#working-agreements).
7. Update the tracker row to `done` with the SHA.
8. Move to the next phase or hand back to the user.

Each phase is independently revertable (`git revert <sha>`) and verifiable in `composer dev` at the corresponding URL.
