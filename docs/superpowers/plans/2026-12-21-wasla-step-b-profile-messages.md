# Redesign Step B Implementation Plan (profile page, Messages, dashboard tab, role bugs)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redo the prestataire public profile page and the messaging screens in the new style, move the prestataire dashboard into a tab of "Mon profil", give the prestataire a Messages tab, and repair the role/navigation bugs found by the audit.

**Architecture:** One shared data hook feeds the Messages list and the dashboard tab (conversations where the user is client OR prestataire). The bottom nav and desktop header are role-aware and show a neutral skeleton until the role is known. The dashboard becomes a component rendered as the first tab of `MonProfil`, selected through a `?tab=` query parameter; `/dashboard` becomes a pure redirect. Client first names for the prestataire come from a narrow security-definer SQL function (migration written, NOT applied to the live database).

**Tech Stack:** React 19, Vite, Tailwind 4 tokens (`src/index.css`), react-router-dom 7, react-i18next (fr/en/ar), Supabase JS, Vitest + Testing Library, lucide-react.

**Spec:** `docs/superpowers/specs/2026-12-21-wasla-step-b-profile-messages-design.md` (approved by the user 2026-12-21; the audit it comes from: `docs/testing/2026-12-21-site-audit-for-redesign.md`).

## Global Constraints

- Tokens only (`bg-surface`, `bg-header`, `bg-surface-muted`, `text-text`, `text-muted`, `text-primary`, `border-line`, `text-ok`, `bg-ok-bg`, `font-display`); no new colour, no hex in components, no `text-gray-*`/`border-gray-*`/`red-600`/`blue-50` in the files you touch (replace them with tokens). No emoji anywhere (the old `👤` avatar placeholders and `⚠️` in touched screens go).
- FR, EN and AR complete for every new string; each task adds its own keys to `src/locales/{fr,en,ar}.json`; `src/__tests__/locales.test.js` (parity + no-emoji) must keep passing. Arabic is best effort and listed for native review in the commit body.
- Touch targets >= 44 px; RTL logical properties (`ms/me/ps/pe/start/end/text-start`), icons that point somewhere flip with `rtl:rotate-180`; keyboard accessible; decorative images `alt=""`/`aria-hidden`.
- Never render `display_name`-like private data that is not needed; the prestataire never sees a client's last name, phone or email.
- No database change is applied to the live project. Migration `018_*` is a file in the repo only. No `Co-Authored-By` line in any commit (user rule). Never write the test password to any file, log, report or screenshot name.
- Baseline: 333 tests pass (`npx vitest run`), `npm run build` passes. Work in a worktree on branch `feat/step-b-profile-messages` created from `main`.
- Verified badge rule everywhere: shown only when `badge` is `verified` or `trusted`.

## Review Focus

- A user with zero conversations (client and prestataire): Messages shows the illustrated empty state, no crash.
- A conversation with no messages yet: preview empty, sorted by `created_at`, no `NaN` date.
- Prestataire rows when the client-name function is NOT applied or returns an error: generic `dashboard.client_label` ("Client"), never `undefined`/`null` text.
- Profile with `null` bio, empty `categories`, no avatar, no portfolio, no reviews, review with `null` comment, very long display name (truncates, RTL safe).
- `/dashboard` opened by a guest (goes to `/login`), a client (goes to `/`), a prestataire (goes to the dashboard tab); `?tab=garbage` falls back to the default tab; an incomplete prestataire profile always lands on the Configurer tab.
- A logged-in user whose profile is still loading never sees the guest items or the other role's items (neutral skeleton).

---

### Task 1: Shared helpers and EmptyState

**Files:**
- Create: `src/data/format.js`, `src/data/profileCompleteness.js`, `src/components/ui/EmptyState.jsx`
- Test: `src/__tests__/format.test.js`, `src/__tests__/profileCompleteness.test.js`, `src/__tests__/EmptyState.test.jsx`

**Interfaces:**
- Produces: `formatShortDate(iso: string, lang: string): string` (day + short month in the given language, via `Intl.DateTimeFormat`; `''` for falsy/invalid input), `formatTime(iso, lang): string` (HH:mm, 24 h), `formatRelative(iso, lang, now = new Date()): string` (time if same day, localized short weekday if within 6 days, else `formatShortDate`), `dayKey(iso): string` (`YYYY-MM-DD` local, for grouping).
- Produces: `computeCompleteness({ bio, categories, wilaya, avatar_url, photoCount }): { percent: number, missing: string[] }` where the five items are `bio`, `categories` (array with >= 1), `wilaya`, `avatar` (`avatar_url`), `photos` (`photoCount >= 1`); `percent = round(done/5*100)`; `missing` lists the keys not done, in that order.
- Produces: `EmptyState({ icon: LucideComponent | null, title: string, text?: string, action?: { label: string, to?: string, onClick?: fn } })` — centred block: soft `bg-header` round with the icon (`size-14`, primary), `font-display` title, `text-muted` text, optional primary pill button/link (min 44 px). Decorative icon `aria-hidden`.

- [ ] **Step 1: Write failing tests** — `format.test.js`: `formatShortDate('2026-12-21T10:00:00Z','fr')` contains `déc`, with `'en'` contains `Dec`, with `'ar'` contains no ASCII letters; `formatTime` returns `HH:mm`; `formatRelative` same day returns a time, 3 days ago returns a weekday, 20 days ago returns the short date; invalid/`null` input returns `''`; `dayKey` groups two timestamps of the same local day identically. `profileCompleteness.test.js`: empty input = `{percent:0, missing:[all five]}`; all filled = 100 and `missing: []`; `categories: []` counts as missing; 3 of 5 = 60. `EmptyState.test.jsx`: renders title/text, renders a link with the right `href` when `action.to` is given (inside a `MemoryRouter`), calls `onClick` when given, icon has `aria-hidden`.
- [ ] **Step 2:** Run `npx vitest run src/__tests__/format.test.js src/__tests__/profileCompleteness.test.js src/__tests__/EmptyState.test.jsx` — expect FAIL (modules missing).
- [ ] **Step 3: Implement** the three files per the signatures above (pure functions; `Intl.DateTimeFormat` with the language tag; guard `isNaN(date)`).
- [ ] **Step 4:** Run the same command — expect PASS.
- [ ] **Step 5: Commit** `feat: date helpers, profile completeness and EmptyState`.

---

### Task 2: Migration 018 (client first names for the prestataire), file only

**Files:**
- Create: `supabase/migrations/018_conversation_client_names.sql`
- Test: `src/__tests__/migration018.test.js`

**Interfaces:**
- Produces (SQL, not applied): `public.conversation_client_names()` — `returns table (conversation_id uuid, first_name text)`, `language sql`, `stable`, `security definer`, `set search_path = public`; body: select `c.id, p.first_name` from `public.conversations c join public.profiles p on p.id = c.client_id where c.prestataire_id = auth.uid()`. `revoke all on function ... from public, anon; grant execute ... to authenticated;`. Header comment: "NOT applied to the live project until the owner says so; the UI works without it".
- Consumed by Task 3 via `supabase.rpc('conversation_client_names')`.

- [ ] **Step 1: Write the failing test** `migration018.test.js` (node `fs`, path relative to repo root): the file exists; contains `security definer`, `set search_path`, `auth.uid()`, `first_name`, `revoke all`, `grant execute`; does NOT contain `last_name`, `phone`, `email`, nor `drop `/`alter table`.
- [ ] **Step 2:** Run it — FAIL (file missing).
- [ ] **Step 3: Write the migration** per the interface; idempotent (`create or replace function`).
- [ ] **Step 4:** Run — PASS. Do not apply it anywhere.
- [ ] **Step 5: Commit** `feat: migration 018 narrow function for client first names (not applied)`.

---

### Task 3: `useConversations` hook and row builder

**Files:**
- Create: `src/hooks/useConversations.js`, `src/data/conversationRows.js`
- Test: `src/__tests__/conversationRows.test.js`, `src/__tests__/useConversations.test.jsx`

**Interfaces:**
- Consumes: `sortConversations(conversations, byConversation)` from `src/data/conversations.js`; `useUnread()` (`byConversation`, `version`); `useAuth()` (`user`); Task 2's `conversation_client_names` RPC.
- Produces: `buildConversationRows({ conversations, userId, clientNames, byConversation }): Row[]` where `Row = { id, otherName: string | null, categoryKey: string | null, avatarUrl: string | null, preview: string, lastAt: string | null, unread: number, role: 'client' | 'prestataire' }`. For a user who is the `client_id`: `otherName = prestataire_profiles?.display_name ?? null`, `categoryKey = prestataire_profiles?.categories?.[0] ?? null`, `role:'client'`. For a user who is the `prestataire_id`: `otherName = clientNames[id] ?? null`, `role:'prestataire'`. `preview` = content of the last message by `created_at` (`''` when none); `lastAt` = last message `created_at` or the conversation `created_at`. Output is sorted with `sortConversations`.
- Produces: `useConversations(): { rows: Row[], loading: boolean, error: boolean }` — one query: `.from('conversations').select('id, client_id, prestataire_id, created_at, prestataire_profiles ( display_name, avatar_url, categories ), messages ( id, content, created_at, sender_id )').or('client_id.eq.<uid>,prestataire_id.eq.<uid>').order('created_at', { ascending: false })`; plus `supabase.rpc('conversation_client_names')` whose error or missing function is swallowed (`clientNames = {}`); refetches when `useUnread().version` changes; ignores stale responses (request counter) and unmount; `loading` true until the first response.

- [ ] **Step 1: Write failing tests** — `conversationRows.test.js`: client viewpoint (prestataire name, category, role), prestataire viewpoint with and without `clientNames` (name `null` without), no messages (empty preview, `lastAt` = conversation `created_at`), unread count from `byConversation`, sorting unread first then latest activity, tolerates `prestataire_profiles: null`. `useConversations.test.jsx` (mock `../supabaseClient`; wrap with a fake auth/unread provider or mock `useAuth`/`useUnread`): asserts the `.or(...)` filter string for the user id, rows returned, RPC error swallowed (rows still returned, names null), `loading` false after resolve, a stale earlier response does not overwrite a newer one.
- [ ] **Step 2:** Run the two test files — FAIL.
- [ ] **Step 3: Implement** both files per the interfaces.
- [ ] **Step 4:** Run — PASS.
- [ ] **Step 5: Commit** `feat: shared conversations hook for both roles`.

---

### Task 4: Messages screen for both roles

**Files:**
- Modify: `src/pages/Messages.jsx` (rewrite), `src/locales/{fr,en,ar}.json`
- Create: `src/components/messages/ConversationRow.jsx`
- Test: `src/__tests__/Messages.test.jsx` (replace the existing Messages test), `src/__tests__/ConversationRow.test.jsx`

**Interfaces:**
- Consumes: `useConversations`, `formatRelative`, `EmptyState`, `CategoryIcon` (props `categoryKey`, `size`, `className`), `Skeleton`, `UnreadBadge`, `useAuth`, i18n `useTranslation` (`i18n.language`).
- Produces: `ConversationRow({ row, lang, onOpen })` — a `<button>`/link row (min 56 px): avatar (`avatarUrl` image) or the trade 3D icon (`CategoryIcon size="mini"`) or a neutral `bg-header` circle with the person's initial; name = `row.otherName` when present; fallback when `null`: `t('dashboard.client_label')` for `role:'prestataire'` and `t('messages.unknown_provider')` for `role:'client'`; preview truncated one line, relative time at the end, unread pill (`UnreadBadge count`) and bold name when `unread > 0`. Click navigates to `/messages/<id>`.
- Page: `<main className="max-w-2xl mx-auto px-4 py-6">`, title `t('messages.title')` in `font-display`; loading = 4 `Skeleton` rows; empty = `EmptyState` (icon `MessageCircle`, title `t('messages.empty_title')`, text for clients `t('messages.empty_client')` with action `{label: t('messages.empty_client_action'), to: '/search'}`; for prestataires text `t('messages.empty_presta')` and no action).
- New keys (all three languages): `messages.empty_title`, `messages.empty_client`, `messages.empty_client_action`, `messages.empty_presta`, `messages.unknown_provider`.

- [ ] **Step 1: Write failing tests** — Messages as client with two conversations (names, previews, unread pill on the unread one, unread first); Messages as prestataire (rows exist, generic "Client" label when the RPC gives no name, first name when it does); empty state per role (client has the Search action, prestataire has none); skeletons while loading; click navigates to `/messages/<id>`; dates use the active language (switch `i18n` to `ar` and assert no Latin month name). `ConversationRow.test.jsx`: bold name and pill only when unread, no-name fallbacks, long name has `truncate`.
- [ ] **Step 2:** Run both files — FAIL.
- [ ] **Step 3: Implement** per the interfaces; add the locale keys in the three files.
- [ ] **Step 4:** Run both files and `src/__tests__/locales.test.js` — PASS.
- [ ] **Step 5: Commit** `feat: messages screen for clients and prestataires`.

---

### Task 5: Conversation screen

**Files:**
- Modify: `src/pages/Conversation.jsx`, `src/locales/{fr,en,ar}.json`
- Create: `src/components/messages/MessageBubbles.jsx` (day separators + bubbles)
- Test: `src/__tests__/Conversation.test.jsx` (extend/replace), `src/__tests__/MessageBubbles.test.jsx`

**Interfaces:**
- Consumes: `formatTime`, `formatShortDate`, `dayKey`, `useAuth`, existing realtime/unread logic (keep behaviour: realtime insert, `markRead`, `refresh`).
- Produces: `MessageBubbles({ messages, userId, lang })` renders a day separator (centred pill with `formatShortDate`) whenever `dayKey` changes, bubbles with the time (`formatTime`) under the text (small, `text-muted`; on the primary bubble `text-white/80`), own messages at the end side (`ms-auto`), other at the start side; logical radii (`rounded-ee-sm` own, `rounded-es-sm` other).
- Page: height from dynamic viewport so there is no double scrollbar: container `flex flex-col h-[calc(100dvh-var(--nav-h))]` — implementer chooses the exact offset by measuring the header + bottom nav on mobile (390x844) and header only on desktop, and states the numbers in the report; header row shows the back button (`ArrowLeft`, flips in RTL, min 44 px), a `bg-header` circle avatar/initial (no emoji), the other party name (client viewpoint: prestataire `display_name` as a link to `/prestataire/<prestaId>`; prestataire viewpoint: first name from `conversation_client_names` if available else `dashboard.client_label`); input = rounded pill `border-line`, send = round primary button with a `Send` icon (rtl flip) and `aria-label={t('messages.send')}`; textarea not needed.
- Fixes: header no longer shifted (~11 px) and no page scroll; replace `text-gray-*`/`border-gray-*` by tokens.
- New keys: `messages.today` ("Aujourd'hui"/"Today"/"اليوم") for the separator when the day is today.

- [ ] **Step 1: Write failing tests** — separators appear once per day and show `messages.today` for today; time shown per bubble; own vs other alignment classes; the send button has an accessible name and is disabled when the input is blank; the client viewpoint header contains a link to `/prestataire/<id>`; the prestataire viewpoint shows the generic label without a name; messages from realtime insert still append (keep existing test).
- [ ] **Step 2:** Run the two files — FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4:** Run both files and the full `Conversation` related tests — PASS.
- [ ] **Step 5: Commit** `feat: conversation screen with day separators, times and rounded composer`.

---

### Task 6: Navigation (BottomNav and Navbar) and role-safe loading

**Files:**
- Modify: `src/components/ui/BottomNav.jsx`, `src/components/layout/Navbar.jsx`, `src/App.jsx` (route changes in Task 7), `src/locales/{fr,en,ar}.json` (only if a new label is needed)
- Test: `src/__tests__/BottomNav.test.jsx`, `src/__tests__/Navbar.test.jsx` (extend)

**Interfaces:**
- Produces: a helper `getNavItems({ user, profile, t }): { state: 'guest' | 'loading' | 'client' | 'prestataire', items: Item[] }` exported from a new `src/components/ui/navItems.js`, where `Item = { key, to, icon, label, match?: string[] }`; used by both nav components so mobile and desktop share one order. Items: guest = Accueil, Rechercher, Connexion; client = Accueil, Rechercher, Messages, Mon profil; prestataire = Accueil, Rechercher, Messages, Mon profil (Messages `to: '/messages'`, Mon profil `to: '/mon-profil-presta'`/`'/mon-profil-client'`). `state:'loading'` when `user` is set and `profile` is `null`: returns only Accueil and Rechercher plus two placeholder items (`key:'skeleton-1'|'skeleton-2'`, no link, rendered as `Skeleton` circles) — never a role item.
- Active matching: an item is active when `location.pathname === to` or starts with `to + '/'` (so `/messages/<id>` keeps Messages active); Mon profil is active for `/mon-profil-presta` and `/mon-profil-client`; Accueil only for exactly `/`.
- Desktop Navbar order for a logged user: Rechercher, Messages (with unread badge), Mon profil, then logout; the active link has `text-primary font-semibold` and a `border-b-2 border-primary` underline; the `nav.dashboard` label is no longer used in the nav (the key stays for the profile tab).
- Messages item carries the `UnreadBadge count={count}` (as today); the badge stays on the top-end corner of the `w-14` pill.

- [ ] **Step 1: Write failing tests** — guest items; client items; prestataire items (4, no dashboard link, Messages present, same order as desktop); `profile === null` with a `user` shows no Messages/Mon profil/dashboard item and no Connexion (loading state); `/messages/abc` marks Messages active and only Messages; unread badge on Messages for both roles; desktop active link underline class on the current route; logout position unchanged.
- [ ] **Step 2:** Run the two test files — FAIL.
- [ ] **Step 3: Implement** `navItems.js` and update both components.
- [ ] **Step 4:** Run — PASS (also run `src/__tests__/App*.test.jsx` if present).
- [ ] **Step 5: Commit** `fix: role-safe navigation with a Messages tab for prestataires`.

---

### Task 7: Dashboard becomes a "Mon profil" tab, `/dashboard` redirect, Tabs restyle

**Files:**
- Create: `src/components/profile/PrestaDashboardTab.jsx`, `src/components/auth/DashboardRedirect.jsx`
- Modify: `src/pages/MonProfil.jsx`, `src/components/ui/Tabs.jsx`, `src/App.jsx`, `src/locales/{fr,en,ar}.json`
- Delete: `src/pages/Dashboard.jsx` and its test (move any still-valid assertions into the new tests)
- Test: `src/__tests__/PrestaDashboardTab.test.jsx`, `src/__tests__/DashboardRedirect.test.jsx`, `src/__tests__/MonProfilTabs.test.jsx`, `src/__tests__/Tabs.test.jsx`

**Interfaces:**
- Consumes: `useConversations`, `useUnread().count`, `computeCompleteness`, `EmptyState`, `ConversationRow`, `useAuth`, Supabase (`prestataire_profiles` select `views, bio, categories, wilaya, avatar_url`, and `portfolio_photos` count by `prestataire_id`).
- Produces: `PrestaDashboardTab()` — three stat cards in a grid (profile views, unread messages, completeness percent with a thin progress bar `bg-primary` on `bg-surface-muted`), a "complete your profile" list when `missing.length > 0` with a button that sets the tab to `profile` (`onGoToProfile` prop), then "Dernières demandes": the first 3 rows of `useConversations` as `ConversationRow`s with a "Voir tout" link (`rtl:rotate-180` chevron) to `/messages`; empty state when none. The profile query uses `.maybeSingle()` (no 406). Props: `PrestaDashboardTab({ onGoToProfile })`.
- Produces: `DashboardRedirect()` — `guest -> <Navigate to="/login" replace />`, `client -> <Navigate to="/" replace />`, `prestataire -> <Navigate to="/mon-profil-presta?tab=dashboard" replace />`; renders `null` while `loading`/profile unknown.
- `Tabs({ items, active, onChange })` keeps its props but becomes scrollable pills: container `flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]`, pill `min-h-11 rounded-full px-4 text-sm font-medium`, active `bg-primary text-white`, inactive `bg-surface-muted text-muted hover:text-text`; the active tab calls `scrollIntoView({ inline: 'center', block: 'nearest' })` when it changes (guard `typeof ... === 'function'`); `role="tablist"`/`role="tab"`/`aria-selected` unchanged; arrow-key navigation not required.
- `MonProfil`: tabs order `dashboard`, `profile`, `account`, `portfolio`; initial tab from `useSearchParams().get('tab')` validated against the four keys, default `dashboard`; when `prestaProfileComplete === false` (incomplete), the initial tab is always `profile`; changing tab updates the query param (`replace`). New label key `profile_setup.tab_dashboard`. The dashboard tab is rendered only for `profile.role === 'prestataire'` (the page is already prestataire-only; a client reaching it is redirected by the existing guard).
- `App.jsx`: `<Route path="/dashboard" element={<DashboardRedirect />} />` placed OUTSIDE `ProtectedRoute` (it handles guests itself). Remove the `Dashboard` import.
- New keys: `profile_setup.tab_dashboard`, `dashboard.unread_label`, `dashboard.completeness_label`, `dashboard.complete_title`, `dashboard.complete_action`, `dashboard.latest_title`, `dashboard.see_all`, and one label per missing item: `dashboard.missing_bio`, `dashboard.missing_categories`, `dashboard.missing_wilaya`, `dashboard.missing_avatar`, `dashboard.missing_photos`. Existing `dashboard.views_label` / `dashboard.views` are reused.

- [ ] **Step 1: Write failing tests** — `DashboardRedirect`: guest to `/login`, client to `/`, prestataire to `/mon-profil-presta?tab=dashboard`, nothing rendered while loading. `PrestaDashboardTab`: shows views, unread total (from `useUnread().count`), completeness 60 % with the missing items listed in order and the action calls `onGoToProfile`, 3 latest rows max with "Voir tout" `href="/messages"`, empty state without conversations, `maybeSingle` is used (mock asserts it) and a `null` row gives 0 views without throwing. `MonProfilTabs`: `?tab=account` opens Mon compte, `?tab=garbage` opens Tableau de bord, an incomplete profile (`prestaProfileComplete:false`) opens Configurer even with `?tab=dashboard`, clicking a tab updates the URL. `Tabs`: pill classes, `aria-selected`, `onChange`, active tab scrolled into view when `scrollIntoView` exists.
- [ ] **Step 2:** Run these four files — FAIL.
- [ ] **Step 3: Implement** (extract the dashboard tab as its own component; do not grow `MonProfil.jsx` beyond the tab wiring).
- [ ] **Step 4:** Run the four files and the whole suite — PASS (fix any test that imported `Dashboard`).
- [ ] **Step 5: Commit** `feat: prestataire dashboard as a tab of Mon profil, role-guarded /dashboard`.

---

### Task 8: Prestataire public profile page

**Files:**
- Modify: `src/pages/PrestaireProfile.jsx`, `src/locales/{fr,en,ar}.json`
- Create: `src/components/profile/ProfileHero.jsx`, `src/components/profile/PortfolioGrid.jsx`, `src/components/profile/ReviewsSection.jsx`, `src/components/profile/ContactBar.jsx`
- Test: `src/__tests__/PrestaireProfile.test.jsx` (extend/replace), `src/__tests__/ReviewsSection.test.jsx`, `src/__tests__/ProfileHero.test.jsx`

**Interfaces:**
- Consumes: `TradeImage`/scene components from `src/components/home/` (`TradeImage({ categoryKey, className })` already picks real photo > scene > 3D icon), `CategoryIcon`, `Badge`/`BADGE_TONES` from `PrestaCard`, `EmptyState`, `Skeleton`, `formatShortDate`, `ContactSheet`, `Button`, existing `increment_profile_views` rpc call (unchanged).
- Produces: `ProfileHero({ profile })` — top band (`aspect-[16/7]`, rounded-b on mobile / rounded-3xl in the column on desktop, `overflow-hidden`) filled by `TradeImage categoryKey={profile.categories?.[0]}`; round avatar (`size-24`, `border-4 border-surface`, overlapping the band bottom by half) showing `avatar_url` or the first letter of the name on `bg-header`; below: name (`font-display` h1, truncate), wilaya (+ commune when present) with `MapPin`, verified pill only for badge `verified`/`trusted` (`bg-ok-bg text-ok`, `BadgeCheck` icon + `t('profile.badge_verified')` word kept), trade chips with `CategoryIcon size="mini"` + `t('categories.<key>')`, experience `t('profile.years_exp')` when present, bio when present.
- Produces: `PortfolioGrid({ photos })` (2-col grid, `rounded-card`, captions) with `EmptyState` (icon `Images`, `t('profile.no_portfolio')`) when empty; keeps the disclaimer line; section title from a key (`profile.portfolio_title`) not the hard-coded word.
- Produces: `ReviewsSection({ prestataireId })` — fetches `reviews` (`select('id, rating, comment, created_at').eq('prestataire_id', id).order('created_at', { ascending: false }).limit(20)`; error or empty = empty state `t('profile.no_reviews')`); header shows average and count (`profile.reviews_summary` with `{{avg}}` and `{{count}}`), each review: 5 stars (`Star` icon, filled up to rating), comment (`null` comment = no paragraph), author label `t('profile.review_author')` ("Client"), `formatShortDate`; section title key `profile.reviews_title`.
- Produces: `ContactBar({ role, onContact, onGuestContact })` — mobile: fixed bottom bar above the nav (`bottom-16 sm:bottom-0`), full-width primary `Button`; from `lg`: not fixed, rendered as a sticky card in the right column (`lg:sticky lg:top-6`). Hidden for the prestataire role (including the owner viewing his own page); `data-testid="contact-btn"` for client, `contact-btn-guest` for guest (unchanged).
- Page layout: `max-w-5xl mx-auto`; below `lg` one column; from `lg` a two-column grid (main column + 320 px sticky contact card). Back button keeps `t('common.back')`, min 44 px, arrow flips in RTL. `404/loading` states: skeleton of the hero instead of the "Chargement" text; not found = `EmptyState` (`profile.not_found`) with an action to `/search`.
- New keys: `profile.portfolio_title`, `profile.reviews_title`, `profile.reviews_summary`, `profile.review_author`, plus the `badge_verified`/`badge_trusted` existing ones reused; the `⭐` is gone (already removed).

- [ ] **Step 1: Write failing tests** — page: renders hero name, wilaya, trade chips, bio; verified pill only for `verified`/`trusted` (not `unverified`/`null`); `categories: []`, `bio: null`, no avatar all render without crash (initial letter avatar); Contacter button for client/guest only, not for prestataire; portfolio empty state vs grid; guest button navigates to `/login?redirect=/prestataire/<id>`; not-found state has the search action; views rpc still called once. `ReviewsSection`: empty state when none/error; average and count; stars count equals rating; `null` comment renders no paragraph; date localized (switch language to `ar`, no Latin month); author label generic. `ProfileHero`: scene/3D icon slot present for the first category, generic placeholder when none.
- [ ] **Step 2:** Run the three files — FAIL.
- [ ] **Step 3: Implement** the four components and the page rewrite; keep `ContactSheet` behaviour.
- [ ] **Step 4:** Run the three files plus the full suite — PASS.
- [ ] **Step 5: Commit** `feat: redesigned prestataire profile page with hero, reviews and sticky contact`.

---

### Task 9: Locale finalisation and token clean-up of touched screens

**Files:**
- Modify: `src/locales/{fr,en,ar}.json`, any touched screen still using `text-gray-*`/`border-gray-*`/`red-600`/`blue-50`/`amber-*` (Login/Register are NOT touched in this step)
- Test: `src/__tests__/locales.test.js` (extend), `src/__tests__/noHardcodedColors.test.js`

**Interfaces:**
- Produces: a test that reads the source of the files touched by Tasks 4-8 (list them explicitly in the test: `Messages.jsx`, `ConversationRow.jsx`, `Conversation.jsx`, `MessageBubbles.jsx`, `BottomNav.jsx`, `Navbar.jsx`, `navItems.js`, `Tabs.jsx`, `PrestaDashboardTab.jsx`, `PrestaireProfile.jsx`, `ProfileHero.jsx`, `PortfolioGrid.jsx`, `ReviewsSection.jsx`, `ContactBar.jsx`, `EmptyState.jsx`) and asserts none matches `/\b(text|bg|border)-(gray|red|blue|amber|green|purple)-\d{2,3}\b/` (exception: none) and none contains an emoji (`\p{Extended_Pictographic}`).
- Locale parity must cover the new `messages.*`, `dashboard.*`, `profile.*`, `profile_setup.tab_dashboard` keys; delete keys that became unreferenced (grep first): report what was deleted/kept; list every new Arabic string in the commit body under "Arabic strings - needs native review:".

- [ ] **Step 1: Write the failing tests** (colour/emoji scan; parity extension).
- [ ] **Step 2:** Run them — FAIL until clean-up is done.
- [ ] **Step 3: Fix** the remaining offenders with tokens; re-read the Arabic of all new keys for consistency with existing wording (reuse existing words for "Messages", "Profil", "Vérifié", "Client", "Voir tout").
- [ ] **Step 4:** Run the full suite and `npm run build` — PASS.
- [ ] **Step 5: Commit** `feat: locale strings and token clean-up for step B`.

---

### Task 10: Browser verification and report

**Files:**
- Create: `docs/testing/2026-12-21-step-b-browser-verification-report.md`, screenshots under `docs/testing/screenshots-step-b/`
- Modify: `docs/ROADMAP.md` (step B done items and what remains)

- [ ] **Step 1:** Run `npx vitest run` and `npm run build`; record the counts.
- [ ] **Step 2: Playwright** on a dev server (`.env.local` already exists in the main repo; copy it into the worktree and delete the copy afterwards; stop the dev server when done and verify no node/vite process of yours remains): MOBILE 390x844 first then desktop 1280x800; FR then AR; EN spot check; as guest, client (`vapsebul@fosil.pro`) and prestataire (`juknafak@fosil.pro`); the password is given by the user in chat and typed only into the login form (never written to files/logs/screenshot names). Check: profile page of a prestataire as guest/client/prestataire (hero, chips, empty states, contact bar mobile vs sticky card desktop, verified pill absent for the test data); Messages as client and as prestataire (rows, generic "Client" label because migration 018 is not applied, empty states by creating/removing nothing in the data), Conversation (no double scrollbar: `document.documentElement.scrollHeight <= clientHeight` on mobile, day separators, times, composer, header link to the profile), bottom nav for both roles (4 items, Messages active on `/messages` and `/messages/<id>`, unread badge position), no wrong-menu flash on a hard reload of `/mon-profil-presta` (sample the nav items repeatedly during load), `/dashboard` as guest/client/prestataire, the dashboard tab inside Mon profil (stats, completeness, latest messages, "Voir tout"), tabs not clipped on 320 px, no console errors (specifically no 406), no horizontal scroll at 320/390/1280, dates localized in AR.
- [ ] **Step 3: Write the report** in French: what passed, what failed, limits (placeholder images/scenes instead of real photos, Arabic unreviewed, migration 018 not applied so client names show as "Client", logged-in data is test data). **Step 4: Commit** `docs: step B verification report and roadmap`.
- [ ] **Step 5: STOP.** Do not merge, push or deploy: report to the user (who tests on his phone and decides). If the user wants the client first names, applying migration 018 is a separate, explicitly approved step.

---

## Self-review notes

- Spec coverage: profile page (T8), Messages for both roles (T3, T4), conversation screen (T5), Messages tab for the prestataire and role-safe nav (T6), dashboard as a Mon profil tab + `/dashboard` redirect + tabs not clipped (T7), role bugs: guard (T7), empty Messages for prestataire (T3/T4), no Messages tab (T6), wrong-menu flash (T6), 406 (T7 `maybeSingle`), active tab and double scrollbar (T5/T6), localized dates (T1/T4/T5/T8), clipped tabs (T7); client first names (T2/T3/T4/T5); locale + token clean-up (T9); verification (T10).
- Types: `Row`, `buildConversationRows`, `useConversations`, `formatRelative`, `computeCompleteness`, `EmptyState`, `getNavItems` are defined in Tasks 1/3/6 and consumed in Tasks 4/5/7/8 with identical names.
- Builder calls recorded: dashboard is the first tab of Mon profil; reviews are display-only with a generic author; completeness is five fixed items; `?tab=` deep link; unread total from `UnreadContext`; skeleton nav while the role is unknown.
- Not in scope: Search, Login/Register, client profile, 404, real photos, wilaya photos, applying any migration.
