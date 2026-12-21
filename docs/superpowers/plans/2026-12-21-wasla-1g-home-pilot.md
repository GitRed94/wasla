# Plan 1G - Home page pilot Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the Wasla home page to match the approved A6 mockup (FR/AR, mobile first) and switch the app's brand colours to the "Méditerranée & terre cuite" palette through the Tailwind `@theme` tokens.

**Architecture:** Presentation-only change plus one read-only Supabase query. The palette lives only in `src/index.css` `@theme`. New small components (`Logo`, `CategoryIcon`, `CategoryTiles`, `AllCategoriesDialog`, `PopularProviders`, `TradeImage`) and pure helpers in `src/data/home.js` keep `Home.jsx` thin. 3D icons are static WebP files in `public/icons3d/`. No schema change.

**Tech Stack:** React 19, Vite, Tailwind CSS 4 (`@theme`), react-i18next, react-router-dom 7, Supabase JS, Vitest + Testing Library, lucide-react.

**Spec:** `docs/superpowers/specs/2026-12-21-wasla-1g-home-design.md` (approved 2026-12-21). Mockup (visual source of truth, open in a browser): `docs/design/1g-home/A6/index.html` (+ `A6/img/*.webp`); screenshots `docs/design/1g-home/A3-m-fr.png`.

## Global Constraints

- Palette tokens (provisional, one-file change later): primary `#1C5FA8`, primary-dark `#134480`, accent (terracotta) `#C8643A`, header background `#F3F7FB`, page background white `#FFFFFF`, text ink `#1A2433`, muted `#5B6778`, line `#E3E8EF`, verified green `#1F6B45` on `#DCF1E5`. Read the exact values the mockup uses at `:root` in `docs/design/1g-home/A6/index.html` (Méditerranée preset) and use them if they differ from the line above.
- NO emoji anywhere in UI strings or locale files (remove the emoji in `home.greeting`; the key is deleted, the mockup heading replaces it).
- Mobile (390 px) first, then desktop (1280 px); FR then AR (RTL); touch targets >= 44 px; text contrast >= 4.5:1; visible focus; honour `prefers-reduced-motion`.
- Existing behaviour must keep working: `/search?category=<key>&wilaya=<w>`, `PrestaRedirect`, auth-aware navbar items, BottomNav, UnreadBadge, language persistence (`i18n.changeLanguage` + `dir`/`lang` on `<html>`).
- No invented facts: no ratings, prices, counts or names on the home; "Vérifié" only when `badge` is `verified` or `trusted`.
- Languages: keep FR, AR and EN (EN stays in the language menu, builder call: removing it would be a regression).
- Test passwords never written to any file; no `Co-Authored-By` lines in commits (user rule); merge, push and deploy only after the user says so.
- Run `npm test` and `npm run build` before every commit that closes a task.

## Review Focus

- Popular providers: zero rows, a Supabase error, or a profile with `categories = []` must not crash the home (hide the section or use the generic image). Task 6.
- Search text: accents, case and Arabic input must match category labels in the active language ("electricien" finds "Électricien"); no match goes to plain `/search`. Task 4.
- RTL: tiles, "Voir tout >" chevron, search button and header mirror; the logo does not. Task 7.
- Long labels ("Informatique & Réseaux", Arabic "إعلام آلي وشبكات") wrap without overflow at 390 px. Task 5.
- Language menu keyboard use: opens, Escape closes, focus returns to the button, current language marked. Task 3.

---

### Task 1: Palette tokens, fonts, page background, contrast test

**Files:**
- Modify: `src/index.css` (`@theme`), `index.html` (add Plus Jakarta Sans to the Google Fonts link), `src/App.jsx` (wrapper class)
- Test: `src/__tests__/tokens.test.js`

**Interfaces:**
- Produces: tokens `--color-primary`, `--color-primary-dark`, `--color-accent`, `--color-header`, `--color-text`, `--color-muted`, `--color-line`, `--color-ok`, `--color-ok-bg`, `--font-display` (existing `--color-secondary`, `--color-surface`, `--color-surface-muted`, `--radius-card` stay; set `--color-secondary` to the accent value so nothing else breaks).

- [ ] **Step 1: Write the failing test** `tokens.test.js`: reads `src/index.css` with `fs`, extracts `--color-primary` and `--color-ok`/`--color-ok-bg`, asserts WCAG contrast of primary on white >= 4.5, white on primary >= 4.5, ok on ok-bg >= 4.5; asserts `--color-header`, `--color-accent`, `--font-display` exist.
- [ ] **Step 2: Run** `npx vitest run src/__tests__/tokens.test.js` - expect FAIL (tokens missing).
- [ ] **Step 3: Implement**: update `@theme` with the palette above; `--font-display: "Plus Jakarta Sans", "Noto Kufi Arabic", sans-serif;`; add the font to `index.html`; in `App.jsx` change the wrapper `bg-surface-muted` to `bg-surface` (the home must be white; other pages' own cards keep their borders).
- [ ] **Step 4: Run** the new test and `npm test` - expect PASS (existing tests unaffected).
- [ ] **Step 5: Commit** `feat: Mediterranean palette tokens and display font`.

### Task 2: Catch-up migration for the views counter

**Files:**
- Create: `supabase/migrations/017_profile_views_catchup.sql`

**Interfaces:** Produces: repo-side definition of `prestataire_profiles.views` and RPC `increment_profile_views(presta_id uuid)` that already exist in the live DB (no live change).

- [ ] **Step 1: Write the file** with `alter table public.prestataire_profiles add column if not exists views integer not null default 0;` and `create or replace function public.increment_profile_views(presta_id uuid) returns void language plpgsql security definer set search_path to 'public' as $$ begin update public.prestataire_profiles set views = views + 1 where id = presta_id and is_visible = true; end; $$;` (exactly the live definition, checked 2026-12-21), plus a header comment: "Already applied in production; kept so a fresh database matches."
- [ ] **Step 2: Verify read-only** with Supabase `execute_sql` that the live column and function match this file (do NOT apply the migration to the live project).
- [ ] **Step 3: Commit** `docs: record views counter migration already live`.

### Task 3: LanguageSwitcher becomes a globe menu

**Files:**
- Modify: `src/components/ui/LanguageSwitcher.jsx`, `src/__tests__/LanguageSwitcher.test.jsx`
- Add i18n keys `lang.menu_label` ("Langue", "اللغة", "Language")

**Interfaces:**
- Produces: `export default function LanguageSwitcher({ className })` renders a button (aria-label `t('lang.menu_label')`, aria-haspopup="menu", aria-expanded) with a globe icon and the current code; opening shows `role="menu"` with 3 `role="menuitemradio"` rows: "Français", "العربية", "English", current one `aria-checked="true"`. Selecting calls the existing change logic (`i18n.changeLanguage`, set `dir` and `lang`) and closes. Languages are one array `LANGS` so adding one is adding a row.

- [ ] **Step 1: Rewrite the tests**: menu closed by default; clicking the button shows three items; choosing "العربية" sets `i18n.language === 'ar'` and `dir=rtl`; choosing "Français" sets `ltr`; Escape closes and returns focus to the button; clicking outside closes; current language `aria-checked`.
- [ ] **Step 2: Run** - FAIL. **Step 3: Implement** (no new dependency; outside-click via document listener in an effect). **Step 4: Run** - PASS (also `Navbar.test.jsx` still passes or is adjusted).
- [ ] **Step 5: Commit** `feat: language menu opened from the globe`.

### Task 4: Home helpers (pure) and category icon data

**Files:**
- Create: `src/data/home.js`, `src/data/categoryIcons.js`, `public/icons3d/` (copy the 18 WebP files from `docs/design/1g-home/A6/img/`: 192 px for all 11 icons, plus 384 px for the 7 main ones; the old 64 px minis were removed because they looked pixelated, user feedback 2026-12-21), `src/components/ui/CategoryIcon.jsx`
- Test: `src/__tests__/home.test.js`, `src/__tests__/categoryIcons.test.js`

**Interfaces:**
- `src/data/home.js` exports `MAIN_CATEGORY_KEYS` = `['plombier','electricien','climaticien','peintre','serrurier','macon','informaticien']` (the one place to edit), `getOtherCategories(categories = CATEGORIES)`: categories not in the main list, `normalizeText(s)`: lower-case + strip diacritics + trim, `matchCategory(query, labelOf)`: returns the category key whose normalised label starts with, else contains, the normalised query (null for empty or no match; shortest label wins ties), `buildSearchPath({ query, wilaya, labelOf })`: `'/search'` plus `category` (from `matchCategory`) and `wilaya` params when present.
- `src/data/categoryIcons.js` exports `ICON_3D` = map category key -> basename: plombier, electricien, climaticien, peintre, serrurier, macon, carreleur, menuisier, vitrier, `informaticien: 'informatique'`, `panneaux_solaires: 'solaire'`; `iconPaths(key)` returns `{ src192, src384, mini } | null`. Files: `/icons3d/<base>-192.webp` for all 11 and `/icons3d/<base>-384.webp` for the 7 main ones. Small uses (mosaic ~50 px, dialog rows ~44 px) display the 192 px file so they stay crisp on 3x screens; never upscale a smaller file.
- `CategoryIcon({ categoryKey, size = 'mini' | 'tile', className })`: 3D `<img>` (alt `""`, decorative; width/height set, `decoding="async"`; `tile` uses `srcSet` 192w/384w, `mini` uses the 192 file) when a file exists, else the category's lucide `icon` from `CATEGORIES`.

- [ ] **Step 1: Write tests**: `matchCategory('electricien', label)` finds `electricien` with labels from fr.json; `'ÉLECTR'` also; `''` and `'zzz'` return null; Arabic query against the Arabic labels works; `buildSearchPath` gives `/search?category=plombier&wilaya=Alger`, `/search` when empty, `/search?wilaya=Oran` when no match but wilaya set; `getOtherCategories().length === CATEGORIES.length - 7`; every key in `ICON_3D` exists in `CATEGORIES` and every referenced file exists under `public/icons3d` (fs check).
- [ ] **Step 2: Run** - FAIL. **Step 3: Implement** the files and copy the assets. **Step 4: Run** - PASS.
- [ ] **Step 5: Commit** `feat: home helpers and 3D category icon map`.

### Task 5: Logo, header (Navbar) and BottomNav restyle

**Files:**
- Create: `src/components/ui/Logo.jsx`
- Modify: `src/components/layout/Navbar.jsx`, `src/components/ui/BottomNav.jsx`, `src/components/ui/Button.jsx`
- Tests: update `src/__tests__/Navbar.test.jsx`, `src/__tests__/BottomNav.test.jsx`, add `src/__tests__/Logo.test.jsx`

**Interfaces:**
- `Logo({ className, showName = true })`: inline SVG viewBox `0 0 48 48`, `fill/stroke: currentColor`, `aria-hidden`; the symbol is the ORIGINAL rounded W: filled circle `cx=7 cy=9 r=4.4`; path `M7 10C9 24 11 38 17 38S21 14 24 14 29 38 35 38 38.5 25 40.5 19.5` stroke-width 4.4 round caps/joins, no fill; hollow ring `cx=41.5 cy=12 r=4.2` stroke-width 3.2. Next to it the text `t('app_name')` in `font-display`. Not mirrored in RTL (`dir="ltr"` on the SVG wrapper).
- Header (both the desktop `<nav>` and the mobile header): background `bg-header`, logo + name left, language menu, then Connexion as an outlined primary pill (guest) / existing items (logged in). Keep every existing link, `data-testid="mobile-header"`, logout behaviour and positions. Desktop guest also shows the filled "S'inscrire".
- BottomNav: active item = solid primary pill with white icon and primary label (was text colour only). Button primary uses `bg-primary hover:bg-primary-dark` (unchanged names), rounded-full variant not required.

- [ ] **Step 1: Update/add tests** first: Logo renders the three shapes and the app name (and name hidden with `showName={false}`); Navbar still shows the same links for guest/client/prestataire; BottomNav active link has the pill class. **Step 2** run - FAIL. **Step 3** implement. **Step 4** run - PASS. **Step 5** commit `feat: logo and tinted header`.

### Task 6: Popular providers section

**Files:**
- Create: `src/components/home/PopularProviders.jsx`, `src/components/home/TradeImage.jsx`
- Test: `src/__tests__/PopularProviders.test.jsx`

**Interfaces:**
- Query (read-only, anonymous allowed like Search): `supabase.from('prestataire_profiles').select('id, display_name, badge, wilaya, categories, views').eq('is_visible', true).order('views', { ascending: false }).limit(6)`. Show 3 cards on mobile, up to 6 from `lg`. Also a stable tie-break by `created_at` is optional.
- `TradeImage({ categoryKey, className })`: fixed 4:3 slot (`aspect-[4/3]`), neutral light background, shows the category's 3D 384 icon centred (or the lucide fallback); if `categoryKey` is missing use a generic placeholder. A constant `TRADE_PHOTOS = {}` (category key -> image URL) is checked first so real photos drop in later without layout change.
- `PopularProviders()`: title `t('home.popular_title')`, cards = trade image + trade name (`t('categories.'+categories[0])`, generic label when `categories` is empty) + wilaya + "Vérifié" pill only when `badge` is `verified` or `trusted` (check icon + word); each card is a link/button to `/prestataire/:id`; "Voir tout" with a chevron (flipped in RTL via `rtl:rotate-180`) aligned to the end, linking to `/search`. No `display_name` shown (placeholder test data), no ratings. While loading render a skeleton (existing `Skeleton`); on error or zero rows render nothing (`null`).

- [ ] **Step 1: Write tests** (mock supabase like other tests): renders cards sorted as returned and links to `/prestataire/<id>`; zero rows -> nothing rendered; error -> nothing rendered and no throw; `badge: 'unverified'` shows no "Vérifié"; `verified` and `trusted` show it; `categories: []` renders a generic card; the select is called with `views` order desc and limit 6 (assert on the mock chain).
- [ ] **Step 2** run - FAIL. **Step 3** implement. **Step 4** run - PASS. **Step 5** commit `feat: popular providers section`.

### Task 7: Search hero, category tiles, "Autres" dialog, ambiance image, Home assembly

**Files:**
- Create: `src/components/home/SearchHero.jsx`, `src/components/home/CategoryTiles.jsx`, `src/components/home/AllCategoriesDialog.jsx`, `src/components/home/AmbianceImage.jsx`
- Modify: `src/pages/Home.jsx`, `src/__tests__/Home.test.jsx`

**Interfaces:**
- `SearchHero()`: `<h1>` `t('home.heading')` ("De quoi avez-vous besoin ?"), a `<form role="form">` with a text input (visible label for screen readers, placeholder `t('home.search_placeholder')` = "Rechercher un service...", `type="search"`), submit button with search icon (accessible name `t('search.submit')`), and a wilaya control: a native `<select>` styled as a pill with a pin icon (options from `WILAYAS`, first option `t('search.all_wilayas')`). Submit navigates to `buildSearchPath({ query, wilaya, labelOf })`, where `labelOf = key => t('categories.'+key)`.
- `CategoryTiles({ onOpenAll })`: title `t('home.explore')`; 7 tiles from `MAIN_CATEGORY_KEYS`, each a button `data-testid="category-card-<key>"` (existing testid kept) with the label top-start and `CategoryIcon size="tile"` bottom-end (min height 176 px mobile, image 108 px, white tile, hairline border, soft shadow, press scale 0.97); plus the "Autres" tile `data-testid="category-card-other"`: same style, label `t('home.other')`, sub-label `t('home.other_count', { count: getOtherCategories().length })` ("12 autres métiers"), a 2x2 mosaic of the first four non-main categories that have a 3D icon (mini, 44-52 px), opening the dialog.
- `AllCategoriesDialog({ open, onClose })`: `role="dialog" aria-modal="true"` with a labelled title (all categories, count = 19), focus moves in on open and back on close, Escape and backdrop close; lists the 8 `CATEGORY_CLUSTERS` with their categories as rows `data-testid="category-option-<key>"` (mini icon + label, >= 56 px rows, navigate to `/search?category=<key>`); a bottom sheet on mobile, centred card from `sm`. No native `<dialog>` (jsdom).
- `AmbianceImage()`: fixed 4:3 (16:9 from `lg`) placeholder block with the caption `t('home.ambiance_caption')` ("Réparation et entretien") and the 3D icons of plombier, peintre and electricien arranged on a soft neutral panel; a constant `AMBIANCE_PHOTO = null` swaps in a real photo URL later. Last on mobile; on `lg` placed beside the heading (grid, two columns).
- `Home.jsx`: `<main className="bg-surface">` composing, in this order: `SearchHero` (+ `AmbianceImage` at `lg`), `CategoryTiles`, `PopularProviders`, `AmbianceImage` (mobile only, bottom), keeping the `AllCategoriesDialog` state. Remove the old selects, clusters grid and greeting.

- [ ] **Step 1: Rewrite `Home.test.jsx`** (same wrapper and mocks): heading "De quoi avez-vous besoin" present and no greeting text with emoji; 7 `category-card-*` tiles (plus `category-card-other`); clicking `category-card-plombier` navigates to `/search?category=plombier`; the "Autres" tile shows "12 autres métiers"; clicking it opens the dialog with 19 `category-option-*` rows grouped under 8 cluster headings, clicking `category-option-vitrier` navigates to `/search?category=vitrier`, Escape closes; typing "electricien" and submitting navigates to `/search?category=electricien`; typing "zzz" navigates to `/search`; choosing a wilaya adds `wilaya=`; mock `PopularProviders` or supabase so the test does not hit the network.
- [ ] **Step 2** run - FAIL. **Step 3** implement. **Step 4** run - PASS and `npm run build`. **Step 5** commit `feat: new home page with search, tiles and popular providers`.

### Task 8: Locale strings (FR, EN, AR) and no-emoji guard

**Files:**
- Modify: `src/locales/fr.json`, `src/locales/en.json`, `src/locales/ar.json`
- Test: `src/__tests__/locales.test.js`

**Interfaces:** new keys under `home`: `heading`, `search_placeholder` (replace), `explore`, `other`, `other_count` (with `{{count}}` plural-free phrasing: "{{count}} autres métiers"), `all_categories_title`, `close`, `popular_title`, `see_all` ("Voir tout"), `verified` (reuse `profile.badge_verified` if equal), `ambiance_caption`, `generic_trade`; delete `home.greeting`, `home.hero_title`, `home.hero_subtitle` only if no longer referenced (grep first). Arabic: translate carefully (cross-check each string with an external dictionary/translator before commit) and list every new Arabic string in the commit body marked "needs native review".

- [ ] **Step 1: Write `locales.test.js`**: all three files contain the same set of `home.*` keys; no value in any locale contains an emoji or pictograph (regex `\p{Extended_Pictographic}`); no `home.greeting`. **Step 2** run - FAIL. **Step 3** implement. **Step 4** run - PASS (`npm test`). **Step 5** commit `feat: home strings in FR, EN and AR without emoji`.

### Task 9: Browser verification and report

**Files:**
- Create: `docs/testing/2026-12-21-1g-home-browser-verification-report.md`
- Modify: `docs/ROADMAP.md` (Plan 1G pilot section: done items and follow-ups)

- [ ] **Step 1: Run** `npm test` and `npm run build`; record the counts.
- [ ] **Step 2: Playwright** on a dev server (create `.env.local` from the existing Supabase env; remove after): MOBILE 390x844 FIRST, then desktop 1280x800; FR then AR (mobile); guest and a logged-in client (use the existing test accounts; the password is given by the user in chat and is NEVER written to any file or log). Check: header tint and logo, language menu (open, choose AR: layout mirrors, `dir=rtl`; back to FR), search typing "plomb" then submit lands on `/search?category=plombier` with results, wilaya filter, 7 tiles + Autres opening the 19-category dialog, popular providers (with the 12 test profiles; "Voir tout" goes to `/search`), no horizontal scroll, no console errors, tab bar active pill, quick pass on `/search`, `/login`, `/mon-profil-client` for colour/contrast sanity. Screenshots in `docs/testing/` named without credentials.
- [ ] **Step 3: Write the report** (what passed, what failed, limits: placeholder images, Arabic strings unreviewed, 8 flat-icon categories). **Step 4: Commit** `docs: Plan 1G home pilot verification report and roadmap`.
- [ ] **Step 5: STOP.** Do not merge, push or deploy: tell the user, who decides (they test on their phone first).

---

## Self-review notes

- Spec coverage: palette tokens (T1), logo + header (T5), language menu (T3), search + tiles + Autres + popular + ambiance (T6, T7), emoji removal and Arabic (T8), views migration (T2), verification (T9), 3D icon assets and fallback (T4). Not in scope by design: other pages' layouts, realistic photos, remaining 3D icons, header colour change (header stays light tinted).
- Types: `iconPaths`, `matchCategory`, `buildSearchPath`, `MAIN_CATEGORY_KEYS`, `getOtherCategories` are defined in Task 4 and consumed in Tasks 6 and 7 with the same names.
- Builder calls recorded: EN kept in the language menu; native `<select>` for wilaya; custom dialog instead of `<dialog>`; popular cards show trade not provider name; `--color-secondary` aliased to the accent.
