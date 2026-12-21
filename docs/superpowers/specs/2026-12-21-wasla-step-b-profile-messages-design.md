# Redesign step B: prestataire profile page, Messages, dashboard moved into "Mon profil", role bugs

Date: 2026-12-21. Status: DRAFT, waiting for the user's approval.
Part of the full-site redesign that follows the home pilot (see `docs/testing/2026-12-21-site-audit-for-redesign.md`, section D, and the 8-step plan). Order chosen by the user: A (Autres tile, done), then B (this document), then Search and the rest.

## Intent and why

The home page was redone in the new style (Airbnb-like, tinted header, 3D icons, rounded search). The rest of the site still looks like the old version, and the audit found real role/navigation bugs. The user wants the whole site redone, starting with the prestataire profile page, the messaging, and the prestataire dashboard, "with the role bugs repaired". Success = a visitor, a client and a prestataire each see a consistent, modern screen in FR, EN and AR, mobile first, and no role can reach a screen that is not theirs.

## Goals

1. **Prestataire public profile page** (`/prestataire/:id`) redesigned (decisions below).
2. **Messages** (`/messages`, `/messages/:id`): one list screen that works for both roles; conversation screen restyled.
3. **Prestataire navigation**: the bottom tab bar and the desktop header show **Messages** instead of "Tableau de bord" (4 items for a prestataire: Accueil, Rechercher, Messages, Mon profil). Same order on mobile and desktop.
4. **Dashboard moved into "Mon profil"** (prestataire): it becomes a tab of the profile page (it keeps the profile views count and gains the simple stats listed below). The `/dashboard` route stops being a top-level screen.
5. **Role and navigation bugs from the audit repaired** (list below), each with a test.
6. Consistent loading (skeletons), empty states (small illustration + one line + one action), localized dates.

## Non-goals (not in this step)

- Search page, login/register, client profile page, desktop header redesign beyond the item change, 404 page (later steps).
- Real photos and wilaya city photos (the user wants to be reminded later; see the follow-ups memory). Cover and avatar use the existing SVG trade scenes and 3D icons.
- New data model, reviews writing flow, payments, push notifications, realtime chat changes.
- Applying migration 017 or any database change, unless a bug fix needs a policy change (then it is a separate, explicitly approved step).

## Anti-goals

- No new colour: tokens only. No emoji. No hard-coded French text: FR, EN and AR must all stay complete (parity test).
- No role may see another role's menu, even for a split second.
- Nothing is merged or deployed without the user's word, and he tests on his phone.

## Decisions taken with the user

- **Messages replaces the Dashboard tab** for the prestataire (user: "on va mettre Messages à la place").
- **Dashboard becomes a tab in "Mon profil"** (user: "tu me la move dans un onglet dans Mon Profil"). Tab order for the prestataire: Tableau de bord, Configurer, Mon compte, Photos. [builder's call to put it first: it is the landing view of the profile area; adjustable]
- **Profile page layout** (user: "ok pour le reste"): top band with the trade scene and the avatar above it; below it the trade with its 3D icon, the city, the "Vérifié" badge only when true, and experience; then portfolio photos and reviews, each with an illustrated empty state; a big "Contacter" button always visible at the bottom on mobile, and a card stuck on the right on desktop.
- Messages screen is the same for both roles; the prestataire's old dashboard list of conversations is now just Messages.

## Approaches considered

1. **Messages for both roles + dashboard as a profile tab (chosen).** One list, one query path, no duplicated screens; the nav is the same shape for both roles. Costs a small refactor of the conversation query and of the profile tabs.
2. Keep Dashboard separate and add Messages as a 5th tab. Rejected by the user: two screens showing almost the same list, five tabs.
3. Merge messages into the dashboard for the prestataire and hide Messages. Rejected earlier: the client already has Messages, roles would diverge again.

## Behaviour details

**Messages list**
- Loads the conversations where the signed-in user is either the client or the prestataire (the audit root cause: the page only queried `client_id`). Row = avatar or trade icon, the other person's name (client name for the prestataire, trade/display name for the client), last message preview, relative time (localized), unread pill (existing per-conversation unread counts). Unread-first ordering stays (existing `sortConversations`).
- Empty state: small illustration, one line, one action (client: "Trouver un prestataire" to `/search`; prestataire: nothing to do, "Les demandes arrivent ici").

**Conversation**
- Height uses dynamic viewport units so the page does not scroll in addition to the message thread (no double scrollbar), header not shifted; day separators, message time, rounded input with a round send button (icon, accessible name), header shows the other person with a link to the profile (client side only). Keeps existing realtime/unread behaviour.
- The "Messages" tab stays active on `/messages/:id`.

**Prestataire dashboard tab (in Mon profil)**
- Shows: profile views (existing), unread messages count, profile completeness (existing completeness signal) with a "complete your profile" action, and the last 3 conversations with "Voir tout" to Messages. No new database tables.
- `/dashboard` for a prestataire redirects to the profile page on that tab; for a client or a guest it redirects to `/` (guest to `/login` as other protected routes).

**Profile page**
- Visitor/client: as above. The prestataire viewing their own public page gets the same page (no edit mode in this step). The "Contacter" action keeps its current behaviour (contact sheet) and its gating by login.

## Bugs to repair (from audit section A, each needs a failing test first)

1. `/dashboard` has no role guard (a client can open it).
2. `/messages` is empty for a prestataire who has conversations (query by `client_id` only).
3. A prestataire has no Messages tab/link.
4. The wrong (client) menu flashes while the profile loads: do not render role-specific items until the role is known (neutral skeleton/guest-safe state instead).
5. Console 406 on `prestataire_profiles?select=views` for a client: the views query must not run for non-prestataires, and a missing row must not error (`maybeSingle`-style).
6. No active tab on `/messages/:id`; double scrollbar and ~11 px header shift on the conversation screen.
7. Dates stay French in AR/EN: format with the active language.
8. Prestataire profile tabs are clipped on mobile (third tab cut): tabs become scrollable pills that stay fully reachable.

## Constraints

- React 19, Vite, Tailwind 4 tokens in `src/index.css` (`bg-surface`, `bg-header`, `text-primary`, `border-line`, `text-muted`, `text-ok` ...), react-i18next with fr/en/ar; Vitest; parity and no-emoji tests in `src/__tests__/locales.test.js` must keep passing and be extended for new keys.
- Touch targets >= 44 px, RTL logical properties, keyboard accessible, mobile 390x844 first then desktop 1280x800, FR first then AR (EN spot check).
- Test accounts (dummy data): prestataire juknafak@fosil.pro, client vapsebul@fosil.pro; the password is given by the user in chat and is never written to a file, log or screenshot name.
- Browser-verify as guest, client and prestataire before reporting done.

## Left to the builder

- Exact visual styling of the cover band, empty-state illustrations (reuse the existing SVG scenes/3D icons where possible), skeleton shapes, relative-time wording, the shape of the shared helper for conversation queries, and the redirect mechanics for `/dashboard`.
- Whether the profile tabs become pill tabs everywhere or only on mobile.
- File split of `MonProfil.jsx` (485 lines) when adding the dashboard tab: extract the new tab as its own component rather than growing the file.

## Verification

- Unit/component tests for every bug above and for the new screens (all three roles), locale parity for new keys.
- Playwright: mobile then desktop, FR then AR, as guest, client and prestataire; screenshots in `docs/testing/`; a short report in French; known limits stated (placeholder images, Arabic strings unreviewed).

## Calls made after the builder check (marked as the author's calls, adjustable)

- **Profile completeness:** a percentage computed from five fixed items: bio, at least one trade, wilaya, avatar, at least one portfolio photo. The existing boolean `prestaProfileComplete` (display_name set) stays the redirect gate only.
- **Reviews on the profile page:** display only. The page reads the existing `reviews` table (public read) and shows rating, comment and date; the author is shown as "Client" (no name, to avoid an RLS change). Empty state when there are none. No writing flow.
- **Deep link to a profile tab:** query parameter, e.g. `/mon-profil-presta?tab=dashboard`. `/dashboard` redirects there for a prestataire. An incomplete prestataire profile still lands on the Configurer tab (gate wins over the default tab).
- **Unread counts:** summed from the existing `UnreadContext` (`byConversation`); one shared hook serves the Messages list and the dashboard tab. No new context.
- **Role not yet known (bug 4):** a logged-in user whose profile is still loading sees a neutral skeleton header/tab bar, never the guest or the other role's items.
- **Prestataire viewing a prestataire page:** "Contacter" stays hidden. Missing prestataire profile on a conversation row shows the generic trade label, not "—".
- **Verified badge:** shown only when the badge value is `verified` or `trusted` (same rule as the home page).
- **Client names for the prestataire's Messages rows (decided by the user: option B):** the prestataire sees the client's FIRST NAME only, and only for clients he has a conversation with. Row-level security cannot restrict columns, so this is done with a narrow database object (a security-definer function or view returning conversation id + first name for the caller's own conversations), not by opening `profiles`. It needs a new migration `018_...sql` written and tested in the repo; it is NOT applied to the live database until the user explicitly says so. Until it is applied, rows fall back to the generic "Client" label (the UI must work with and without the name). Last name, phone and email are never exposed.
