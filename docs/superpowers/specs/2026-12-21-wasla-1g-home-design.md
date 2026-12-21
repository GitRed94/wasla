# Plan 1G - Home page redesign (pilot) - Design

Status: APPROVED by the user on 2026-12-21 ("yes je valide pour le moment"), with the provisional defaults: light tinted header, palette Méditerranée & terre cuite, white tiles with hairline border and soft shadow. Date: 2026-12-21.
Latest mockup: `docs/design/1g-home/A6/index.html` (palette lab `A5-palette-lab.html`, 3D icon exports in `A6/img/`).
Mockups (source of truth for the look, open in a browser):
- `docs/design/1g-home/A3-index.html` (approved look; screenshots `A3-m-fr.png`, `A3-d-fr.png`)
- `docs/design/1g-home/A2-index-original-logo.html` (contains the logo the user prefers, see Logo)
Prompt/brief that led here: `docs/superpowers/specs/2026-12-21-wasla-1g-home-pilot-brief.md`.

## Intent and why
Wasla (services marketplace, France-style French + Arabic, Algeria first, Morocco later) currently looks generic (blue #2563EB / green, Inter, 19 small identical icon cards, a "Bonjour" greeting with an emoji, two selects and a button). The user wants the app to give desire to go further: "like Airbnb but more alive", hyper-intuitive like TaskRabbit / Airbnb / Urban Company / Thumbtack / Fiverr, beautiful buttons and colours, no AI-typical emojis, less plain text. The home page is the pilot: validate the look (colours, buttons, tiles, logo) on one page, test it, then extend to the whole app in a later plan.

## Goals
- New home page matching the A3 mockup, in FR and AR (RTL), mobile first (390 px) then desktop (1280 px).
- Global colour change: the app's primary colour moves from blue to ember orange through the tokens in `src/index.css` `@theme` (decision "Option B"), so the other pages stay coherent while they are not yet redrawn. Other pages are NOT redesigned in this plan.
- New logo (one continuous W stroke from a filled dot to a hollow ring) used in the header.
- A reusable set of 19 illustrated category icons.
- Language switcher via a menu opened from the globe (see below).

## Non-goals
- Redesigning pages other than Home (Search, Login, Register, Dashboard, Messages, profiles...). Only their colour changes through tokens. Their layout is untouched.
- Real photos (placeholders only), real ratings, prices, provider names or counts.
- Moroccan market, new languages beyond FR and AR (menu must merely be extensible).
- Fixing the Firefox mobile cut-offs, logout button position, or final functional guide (separate, later).

## Anti-goals (a failure even if it works)
- Any emoji in the UI (including `home.greeting` "Bonjour" in fr/en/ar locale files: the mockup replaces the greeting with "De quoi avez-vous besoin ?").
- Invented facts: "popular" must be backed by a real criterion, no fake stats, no fake portraits.
- Text walls, template look, white icon blob on top of a coloured tile (the user rejected it).
- Cream background anywhere except the header bar.

## Constraints
- Stack: React 19, Vite, Tailwind CSS 4, react-i18next, lucide-react for existing UI icons, Supabase, Vitest. Existing tokens in `src/index.css` (`--color-primary`, `--color-primary-dark`, `--color-secondary`, `--color-surface`, `--color-surface-muted`, `--color-text`, `--radius-card`, `--font-sans`).
- Touch targets >= 44 px, text contrast >= 4.5:1, visible focus, `prefers-reduced-motion` respected, RTL mirrored (except the logo, which is not mirrored).
- Existing behaviour must keep working: search by category/wilaya (`/search?category=...`), the 19 categories in 8 clusters (`src/data/categories.js`), auth-aware header, bottom tab bar, unread badge on Messages.
- Free-tier Supabase: no new heavy queries on the home page.
- Test passwords never written in files or logs; browser tests mobile FIRST, then desktop, FR then AR.

## Approaches considered
1. Home only, own colours: low risk, but the rest of the app stays blue and the transition between pages looks broken.
2. **Home + global colour tokens (chosen by the user, "Option B")**: the home is redrawn, the orange primary is applied app-wide through tokens, other pages keep their layout. Validates buttons and colours on the real app before the full rollout.
3. Home + new shared components (buttons, fields) everywhere: more work and more risk for a pilot; deferred until the user has seen the result.
Visual directions A to E were compared (mockups in the scratchpad, artifact); the user chose A (Airbnb-like warm) and refined it (A2 then A3).

## Decisions taken with the user
- Palette (UPDATED 2026-12-21, provisional, user said "Méditerranée et terre cuite m'a l'air pas mal du tout"): preset "Méditerranée & terre cuite" from the palette lab (`docs/design/1g-home/A5-palette-lab.html` once copied; presets in the mockup): primary blue `#1C5FA8`, dark `#134480`, terracotta accent `#C8643A`. The final choice stays open until the user confirms after seeing the full mockup; the palette must live ONLY in the `@theme` tokens so changing it is a one-file edit. The previous ember palette (primary `#CF3C16`, dark `#A82E0E`, cream `#FFF3E8`, ink `#2B1D17`, muted `#6B5A52`, line `#F0E2D9`, verified `#1F6B45` on `#DCF1E5`) is the fallback. Rule from the user: FEWER colours (one main colour, neutrals, at most one accent). The six pastel tile tints are DROPPED. Everything below the header is pure white; the header keeps a light tinted background for now (user: header colour to be decided later, options in the A4/A5 mockups).
- Tiles (user, provisional): one identical neutral tile for all categories, white with hairline border and soft shadow (style A) or a very light grey (style B); choice pending, default A. The icon sits directly on the tile.
- Fonts: Plus Jakarta Sans (headings), Inter (body), Cairo (Arabic) in the mockup; the builder may keep Inter + Noto Kufi Arabic from the app if it harmonises (builder's call, keep headings distinctive).
- Buttons and text styles: as in A3 (user: "nickel").
- Page structure, in this order: header bar (logo + app name, globe language menu, Connexion) / "De quoi avez-vous besoin ?" with search field "Rechercher un service..." and wilaya chip / "Explorer les catégories": main category tiles + "Autres" tile that opens all 19 grouped by the 8 clusters / "Prestataires populaires": big image cards (illustration of the trade for now, fixed 4:3 slot so real photos can replace it), trade, wilaya, "Vérifié" badge, "Voir tout >" at the bottom right (mirrored in RTL) / illustrative ambiance image ("Réparation et entretien"), last on mobile, beside the heading on desktop.
- Category tiles: tinted background, large illustrated icon in a corner, label; icon sits directly on the tint (no white blob).
- Icons (UPDATED 2026-12-21): the user chose 3D miniature icons, rendered offline with the `3d-icons` skill (jaksenc, MIT; three.js MIT) and delivered as static WebP/PNG at 96/192/384 px (about 60 KB per icon in 3 sizes, no WebGL in the app). Use them LARGE on tiles (the 3D look blurs at 48 px; flat wins there). Restrained materials (chrome, brass, ceramic, wood) with one accent colour (blue or terracotta). Built so far: plombier, électricien, peintre, serrurier (colours being adjusted: the padlock must not be blue); to build: climaticien, maçon, informatique & réseaux, plus 4 for the "Autres" mosaic; the remaining icons of the 19 follow after the mockup is validated (10 to 20 h of machine work for all 19). One `CategoryIcon` component maps category id to image, with the flat SVG set as fallback for categories not yet rendered. Sources (`.mjs` scenes) live in the repo under a tools folder, rendering is a dev script (Python + Playwright + Chromium, about 1 GB install), not part of the app build. The earlier flat set below remains as the fallback.
- Previous flat icons: 19 hand-drawn duotone SVG icons (in the A3 file), kept as fallback. Weak ones (user's words: "un peu nases", Peintre redrawn in A3) can be improved later; free libraries were compared (Phosphor, Fluent Emoji, Noto, Tabler: all MIT/Apache) and judged less fitting. Replacing them later must stay a one-file change (one icon component keyed by category id).
- Logo: the user prefers the ORIGINAL rounded logo from A2 (not the A3 "geometric" one, "trop droit"). Use this symbol (viewBox 0 0 48 48, colour primary): filled circle cx7 cy9 r4.4; path `M7 10C9 24 11 38 17 38S21 14 24 14 29 38 35 38 38.5 25 40.5 19.5` stroke-width 4.4, round caps/joins, no fill; hollow ring cx41.5 cy12 r4.2 stroke-width 3.2. The user said it could still be "improved a bit": the builder may propose a refinement, but must keep the rounded character and show it to the user before shipping.
- Language switcher: clicking the globe opens a small menu (list of languages with the current one marked), not a FR/AR toggle. Two entries today (Français, العربية); built so adding a language is adding a row. Current switching logic (`i18n.changeLanguage`, `dir`/`lang` on `<html>`) is kept.
- "Prestataires populaires" criterion: most viewed. The counter exists in the live database (`prestataire_profiles.views`, RPC `increment_profile_views`, checked 2026-12-21) but NO migration file in `supabase/migrations/` creates it: the builder must add a small catch-up migration or note it, without changing the live schema. No ratings exist. Selection (builder call, checked against live data: 12 profiles, all visible, 0 verified): `is_visible` providers ordered by `views` desc, top 3 on mobile and up to 6 on desktop. Do NOT require verified (there are none yet). The "Vérifié" badge is shown only on a card whose `badge` is `verified` or `trusted`, never fabricated. Fewer providers than slots: show what exists; zero providers: hide the whole section (no empty cards). Images: the trade illustration for now.
- Main tiles (confirmed by the user): Plombier, Électricien, Climaticien, Peintre, Serrurier, Maçon, Informatique & Réseaux, plus "Autres" (option C). The list of 7 lives in ONE place (a constant in `src/data/categories.js` or next to it) so it can later be driven by real data (providers or views per category). The "Autres" tile shows a mini mosaic of 4 real category icons from the remaining 12 and the label "12 autres métiers" (count computed as total minus main, never hard-coded; the mockup's "19 métiers" on the tile is superseded; the dialog title keeps the full list of all 19). Existing `data-testid="category-card-*"` ids are kept on the tiles.
- Verified badge: small shield/check icon plus the word "Vérifié" on a green pill (always keep the word, also in Arabic).
- Logo (user, 2026-12-21): REVERT to the original rounded A2 logo. The A3 "geometric" one was too straight. (`A3-index.html` in docs has been updated to the original.)
- Look critique (user): the palette and the hand-drawn icons still "look made by AI". Acceptable for the pilot; the plan must keep icons and illustrations swappable (single `CategoryIcon` component, single illustration slot per card) so professional assets can replace them without touching the layout.
- Search field (builder call, to confirm): the typed text is matched against the category labels in the current language; a match goes to `/search?category=<id>`, no match goes to `/search`. The wilaya chip opens a menu reusing the existing wilaya list and is passed as `wilaya`. "Voir tout" goes to `/search`.
- Header: logged-out header as in the mockup (logo, globe menu, Connexion). Logged-in header keeps its current items (restyled only; logout position unchanged, it is a later item). The mobile bottom tab bar is restyled with the new colours, not redesigned.
- Arabic: all new strings are translated carefully, cross-checked against an external source, and flagged for native review before production. Existing Arabic category labels from `ar.json` are kept.

- Images (user, 2026-12-21): the trade illustrations and the hero scene will be replaced by realistic images, generated with a specialised AI image tool chosen by the user (e.g. Grok) from the prompt pack `docs/design/1g-home/image-prompts.md` (faceless, no text/logo, 4:3, WebP under 150 KB), later by real photos of providers' work. The builder keeps the fixed 4:3 slot. The user must check the commercial-use terms of the chosen tool; Claude has no image-generation tool in this environment and will not call a paid generator without the user's explicit access.
- Arabic (user): translate carefully with an external cross-check, flag the result for native review before production.

## Left to the builder
- Component split and file names (e.g. Home sections, `CategoryIcon`, `Logo`, `LanguageMenu`), Tailwind token naming for tints, how the "Autres" sheet is implemented (native `<dialog>` as in the mockup is fine), animation details, exact breakpoints (mockup: 2 columns from 640 px, 3 from 900 px).
- How to query popular providers cheaply (existing tables; no new schema unless unavoidable; if a migration seems needed, stop and ask).
- Removing the emoji from fr/en/ar `home.greeting` and any now-unused locale keys.
- Updating existing tests that assert old home content; adding tests for sorting/selection of popular providers, language menu behaviour and icon-per-category coverage (all 19 ids have an icon).

## Verification expected (before merge)
Vitest suite green; build passes; Playwright on a dev server: mobile 390 then desktop 1280, FR then AR, home logged out and logged in; check header-only cream, tiles, "Autres" sheet, language menu, no horizontal scroll, no console errors; a quick pass on 3 other pages (Search, Login, MonProfil) to confirm the colour change did not break contrast. Merge, push and deploy only after the user says so.

## Open points for the user
- Final logo refinement approval (see Logo).
- Arabic native review (before production).
