# Wasla Roadmap — Foundation to Play Store

**Last updated:** 2026-10-03

---

## Phase 1 — MVP

### Plan 1A — Foundation ✅ DONE
Auth (email + phone OTP), roles, i18n (FR/AR/EN + RTL), Navbar, DB schema, Vercel deploy, security hardening.
`docs/superpowers/plans/2026-06-23-wasla-1a-foundation.md`, `docs/superpowers/plans/2026-06-23-wasla-security-hardening.md`

### Plan 1B — Discovery ✅ DONE (2026-06-24)
Home page (hero + category grid + search bar), `/search` results (filter by category + wilaya), `/prestataire/:id` profile (bio, badge, portfolio, contact button), ContactSheet (send first message only). Seed data: 10 fake prestataires.
`docs/superpowers/plans/2026-06-24-wasla-1b-discovery.md`

### Plan 1C — Messaging ✅ DONE (2026-06-24)
Full conversation thread (`/messages/:id`), inbox (`/messages`), real-time (Supabase Realtime). Dashboard for prestataires to see received requests.
`docs/superpowers/plans/2026-06-24-wasla-1c-messaging.md`

### Plan 1D — Fix + Polish ✅ DONE (2026-06-25)
ContactSheet layout truncation fix + navigate-to-conversation-on-send, mobile navbar messages/dashboard icon, PrestaireProfile i18n cleanup. (Smaller scope than originally planned "Prestataire Tools" — that work landed under 1E instead, see below.)
`docs/superpowers/plans/2026-06-25-wasla-1d-fix-polish.md`

### Plan 1E — Profiles & Registration ✅ DONE (2026-06-27)
This is where "Prestataire Tools" actually landed: registration Step 2 for both roles, categories expanded 8 → 19 (clustered, with incompatible-pair warnings), `/mon-profil-presta` (edit profile, category lock + primary category, portfolio photo upload, max 6 photos), `/mon-profil-client` (new — first/last name, wilaya, phone), Navbar profile icon, portfolio gallery + profile-view counter on the public prestataire page and dashboard.
`docs/superpowers/plans/2026-06-27-wasla-1e-profiles-registration.md`

### Round 3 polish (2026-07 → 2026-08-03, no formal plan doc)
Keyboard nav in SelectField, scroll-to-top, presta profile redirect, years_exp strict validation, form field contrast, logout spinner, dashboard realtime, signingOut reset on login, SelectField search filter, category search fix, validation message fixes, dark-background text-contrast fixes.

### Plan 1F — Design Overhaul ✅ DONE (2026-08-04)
Visual redesign: Uber/Airbnb/Doctolib-style, blue (`#2563EB`) + green (`#10B981`) palette, Inter font, Lucide icons, rounded cards, mobile bottom nav. Profile pages restructured into tabbed ("ribbon") layouts — `/mon-profil-presta` gets 3 tabs (Configurer mon profil / Mon Compte / Photos de réalisations), `/mon-profil-client` gets 2 (Configurer mon profil / Mon Compte). Password-change flow upgraded to 3 fields (current + new + confirm) with re-authentication. Mobile sign-out added to the "Mon Compte" tab (`SignOutButton`) after final review caught it missing. No new backend features.
Spec: `docs/superpowers/specs/2026-08-04-wasla-design-overhaul-design.md`
Plan: `docs/superpowers/plans/2026-08-04-wasla-design-overhaul.md`
Built via 13 tasks (subagent-driven-development) + 1 final-review fix wave, 74 tests passing, pushed to origin/main.
Explicitly deferred out of 1F: trust badges ("Vérifié", "Intervention rapide", "Disponible aujourd'hui"), WhatsApp/one-click-call buttons, payment method display (BaridiMob/CIB/cash), geolocation, ratings/reviews UI.
Manual browser verification done 2026-12-05 (checklist at `docs/testing/2026-08-04-wasla-1f-manual-test-checklist.md`, 26 cases); the findings were fixed in Plan 1F.1 below.

### Plan 1F.1 — Post-test fixes ✅ DONE (2026-12-12)
Fixes from the 1F manual test run: login and register show visible validation and server-unavailable errors (no more silent native bubbles); sign-out icon in the mobile header; password form collapsed behind a "Changer le mot de passe" button; "ci-dessous" → "ci-dessus"; `100vh` → `dvh` (Conversation, App, Login, Register); a prestataire's wilaya, commune and years of experience are locked after first save (DB trigger `lock_prestataire_location`, migration 015, plus read-only UI).
Plan: `docs/superpowers/plans/2026-12-05-wasla-1f1-post-test-fixes.md`
Open follow-ups:
- **Admin workflow** to change a prestataire's wilaya / commune / experience (requests table + admin screen). Until then an admin edits the row in the Supabase dashboard.
- **Firefox mobile URL-bar symptom on the profile and dashboard pages** is not reproduced in Chromium (BottomNav 55px, wrapper padding 64px, last button 41px clear). Needs a check on the user's real phone; likely cause is the browser toolbar vs the fixed BottomNav, not `min-height`.
- Finding #7 (error when sending a message) not reproduced; most likely Supabase free-tier auto-pause waking the database. Re-check if it recurs on a warm project.
- Minor: Login `authErrorKey` maps status 0 (network error) to "auth_failed"; some Arabic strings on /register are still French; an error already on screen is not re-translated on language switch.

### Plan 1F.2 — Per-field validation UX ✅ DONE (2026-12-20)
On /login and /register every invalid field now gets a red border, `aria-invalid="true"` and its own message directly under it (`<p id="<fieldId>-error" role="alert">`); all empty fields are flagged in one submit, focus moves to the first invalid field, and the error clears when the user types in that field. Server errors stay in the top banner. Verified in a real browser (mobile 390x844 then desktop 1280x800, FR and AR): `docs/testing/2026-12-20-1f2-browser-verification-report.md`.
Plan: `docs/superpowers/plans/2026-12-20-wasla-1f2-field-validation-ux.md`

### Plan 1F.3 — Live unread badge + stale banner fix ✅ DONE (2026-12-20)
A live red unread-messages badge (screen-reader label with the real count, "9+" above 9, hidden at 0) now sits on the prestataire's "Tableau de bord" nav item and the client's "Messages" nav item, in both the mobile bottom bar and the desktop navbar, updated in realtime without reload. Migration 016 lets the recipient mark messages read; opening a conversation marks incoming messages as read and clears the badge. On /login and /register the server/auth error banner is now cleared when switching between the email and phone tabs. Verified in a real browser: `docs/testing/2026-12-20-1f3-browser-verification-report.md`.
Plan: `docs/superpowers/plans/2026-12-20-wasla-1f3-unread-badge-and-banner.md`
Follow-ups:
- Unread indicator per conversation in the Messages and Dashboard lists.
- Messages arriving while the browser tab is hidden are marked read immediately (known limitation).
- Browser/OS push notifications for when the app is closed (Phase 2).
- Migration 016's trigger is an allow-list of today's columns; safer form is `to_jsonb(new) - 'read_at' = to_jsonb(old) - 'read_at'` (not urgent, needs a new migration).
- Realtime scaling: RLS is checked per subscriber per change; later move to a per-user broadcast channel, an `in.(...)` filter or a counter table.
- A recipient can set `read_at` to any timestamp (harmless until read receipts are shown).

### Plan 1F.4 — Live conversation lists + per-conversation unread pill ✅ DONE (2026-12-21)
The last-message preview is now live on both lists (prestataire Dashboard and client Messages page). Root cause of the Dashboard never updating: its realtime channel never subscribed because `conversations` is not in the realtime publication (see `docs/testing/2026-12-21-dashboard-preview-diagnosis.md`); both lists now refresh from the shared unread/message events. Each row with unread messages shows a red pill with that conversation's unread count (screen-reader text "Messages non lus : N"), bold name and preview, and unread conversations are sorted to the top, then by last-message time. Verified in a real browser (mobile and desktop, French and Arabic): `docs/testing/2026-12-21-1f4-browser-verification-report.md`.
Follow-ups:
- The unread count query is capped at PostgREST's 1000 rows; use an RPC/view with `group by` later.
- A conversation row with no message yet does not appear live until its first message.
- On a transient refetch error the lists blank instead of keeping the previous content: keep the previous list.
- The Dashboard refetches `views` on every bump.

### Feedback from the user's real-phone test of 1F.1 (2026-12-20)
- **Firefox mobile, MonProfil**: bottom of the page still cut off, same as before. Not fixed by `dvh`. Revisit at the end (check toolbar position, BottomNav offset, `env(safe-area-inset-bottom)`).
- **Firefox mobile, Conversation page (prestataire account), reported 2026-12-21** — same root problem as the MonProfil cut-off above (dynamic browser toolbar vs fixed BottomNav / `100dvh` heights), seen on the messaging screen too.
  - Steps to reproduce: 1) Firefox on a phone, log in with a prestataire account. 2) Open "Tableau de bord" and open a conversation. 3) Try to send a message and scroll in the conversation.
  - Observed: the bottom bar (Accueil, Rechercher, Tableau de bord, Mon profil) is cut off, and so is part of the "Écrire un message" input area, so typing and sending is awkward.
  - Expected: the whole input and the bottom bar stay visible and usable above the browser toolbar.
  - Not reproducible in Chromium (Playwright 390x844). Fix with the new design (Plan 1G) and re-test on a real Firefox phone; candidates: `env(safe-area-inset-bottom)`, `interactive-widget=resizes-content` viewport meta, `visualViewport`-based height instead of the fixed `calc(100dvh - 121px)` in `src/pages/Conversation.jsx`.
- **Login/Register validation is not good enough** (FIXED in Plan 1F.2): only a generic "Ce champ est requis" appears above the fields. Needed: red border on each invalid field, and an error message under each field saying which one is missing. To fix before or inside 1G.
- **Sign-out placement**: on mobile the sign-out icon is in the top header while the login button sits at bottom right; keep them in the same place. Decide in 1G.
- **In-app notification when a message arrives** (user is on another screen, e.g. badge or toast on Messages). Fits Phase 2 notifications or 1G.
- **End of project: write a functional guide** (epics / user stories) with every feature's requirements and the reason behind each rule (e.g. why the password change is collapsed, why current password is asked first).
- Items 4, 5, 6 and 7 of the original findings confirmed OK on the phone.

### Plan 1G — Visual Redesign ("explosive" look) ⏳ IN PROGRESS (pilot: home page built on `feat/1g-home-pilot`, not merged)
**Pilot: home page** — done on the branch (guest browser check in `docs/testing/2026-12-21-1g-home-browser-verification-report.md`, 308 tests, build OK): new palette tokens, tinted header with new logo, language menu (FR/AR/EN, RTL), search + wilaya hero, 7 category tiles with 3D icons + "Autres" dialog (19 categories), popular providers (trade + wilaya, no names), ambiance panel, bottom tab pill.
Follow-ups: decide header colour; confirm palette and tile style; real images via `docs/design/1g-home/image-prompts.md` (placeholders today); 8 remaining 3D icons; native-speaker review of Arabic strings; other pages' layouts (Search, profile, auth, dashboard); migration 017 recorded but not applied; fix should-fix items from the report (html `lang`/`dir` at first load, header/content alignment on desktop, 320 px header and "Autres" tightness, low-contrast grey text); logged-in checks on a real phone.
Original plan below.
Goal: make the app more vivid and enjoyable — stronger colours, more satisfying buttons, livelier animations — while staying trustworthy (open question: how far to move from 1F's "subtle, minimal" brief).
Approach — design A/B testing before any app-wide rollout:
1. Generate 2–3 design directions with the `ui-ux-pro-max` skills (palette, fonts, button style, motion level).
2. Apply each direction to **one or two pilot screens only** (e.g. Home, then a second screen such as Search or the prestataire profile), so the variants can be compared side by side.
3. Compare the variants and iterate until one direction is chosen.
4. Save the winning direction as the app's design system (single source of truth), then roll it out to all screens with the usual spec → plan → build → manual-test cycle.
Must land **before Phase 2**, so the new Phase 2 screens are built in the new style from the start.
Prep notes: colours are already centralised in `src/index.css`; `Badge.jsx` and `Register.jsx` still hard-code a few colour values and should be moved to tokens.

---

## Phase 2 — Trust & Engagement
Admin panel (manual badge approval), favorites, push notifications, profile verification workflow, ratings dashboard. Likely home for the items deferred out of 1F above (trust badges, ratings/reviews UI).

## Phase 3 — Scale
GPS geolocation, commune-level search, Arabic RTL polish, SEO (possible Next.js migration), moderation tools.

## Phase 4 — Mobile
Capacitor wraps the React app → Android APK → Google Play Store.

### Redesign Step B — profile page, Messages, dashboard tab, role bugs ✅ DONE on `feat/step-b-profile-messages` (2026-12-21, not merged)
Public prestataire profile (hero, chips, portfolio, reviews empty state, fixed contact bar on mobile / sticky card on desktop), Messages for both roles with a shared conversation list, conversation screen without the double scrollbar and with a link to the profile, 4-item role-safe bottom nav (Messages active on `/messages/<id>`), dashboard moved into a tab of Mon profil (`/dashboard` redirects by role), tabs scrollable at 320 px, localized dates, wrong-menu flash, role guard on `/mon-profil-presta`. 445 tests, build OK. Verification: `docs/testing/2026-12-21-step-b-browser-verification-report.md`.
Remaining / next:
- **Next: Search redesign.** REMIND the user: wilaya city photos and real images (placeholder scenes today).
- Legacy colour offenders still to migrate to the new tokens: MonProfil, Badge, ContactSheet, FieldError, PasswordChangeForm, PrestaCard, SelectField, Login, Register, MonProfilClient, Search.
- Arabic native-speaker review.
- Hard-coded 133/69 px conversation height offsets (`src/pages/Conversation.jsx`): replace with a layout that does not depend on header/nav heights (also relevant to the Firefox mobile cut-off).
- Migration 018 (client first names for prestataire messages) awaits the owner's explicit go; until then the prestataire sees the generic "Client" label (and a harmless 404 on `rpc/conversation_client_names`).
- Migration 017 is recorded but NOT applied.
- Not verified in browser: unread badge (no unread data), empty Messages/portfolio states (test data has none).
- `AuthContext.fetchProfile` uses `.single()` on `prestataire_profiles` (406 for a brand-new prestataire, pre-existing).
- `prestaProfileComplete` is not refreshed after the first save (PrestaRedirect may bounce until reload).
- Nav skeleton stays forever if the profiles fetch fails (no mobile logout in that state).
- The `messages ( ... )` embed in `useConversations` loads every message just for the preview; switch to a last-message view/RPC when volume grows.
- The "You:" preview prefix was dropped from conversation rows.
- Deferred test gaps: Conversation with zero messages / very long word / echo dedupe / midnight-flaky separator test, Messages branches, migration 018 where-clause regex, nav a11y and role-null cases.
- Duplicate `h2` when EmptyState is used inline next to another section heading.
