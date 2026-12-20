# Plan 1F.3 — Live unread-message badge + stale login banner Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** (1) A server/auth error banner on Login and Register disappears when the user switches tab. (2) A live red badge with the number of unread messages appears on the "Tableau de bord" nav item for prestataires and on the "Messages" nav item for clients, updating without a page refresh.

**Architecture:** Messages already have a nullable `read_at` column that nothing sets. A new migration lets the *recipient* (and only the recipient) set `read_at` once. An `UnreadProvider` context counts `messages where read_at is null and sender_id <> me` (RLS already limits rows to my conversations) and refetches on Supabase Realtime INSERT/UPDATE events on `messages`. `Conversation` marks incoming messages read while it is open. A small `UnreadBadge` renders the count in `BottomNav` (mobile) and `Navbar` (desktop).

**Tech Stack:** React 19, Vite, Tailwind 4, react-i18next (fr/en/ar), lucide-react, Supabase (Postgres RLS, Realtime), Vitest + Testing Library.

**Spec:** User request of 2026-12-20: "une notif quand je reçois un message, en live, sans rafraîchir; pour le presta un petit 1 sur l'icône Tableau de bord, pour le client sur l'icône Messages." And: "quand je switch de l'onglet téléphone à email, le message d'erreur reste, il ne doit pas rester."

## Global Constraints

- Badge shows the number of unread MESSAGES (not conversations), hidden at 0, text `9+` above 9.
- Badge is a red pill (`bg-red-600 text-white`), positioned on the nav icon; RTL-safe (use `end-`/logical positioning, not `right-`); `aria-label` from `t('nav.unread_messages', { count })` (new key in fr/en/ar); min size such that a single digit is a circle.
- Only messages sent by the OTHER party count; own messages never.
- The migration must let a user set `read_at` ONLY on messages of their own conversations that they did not send, ONLY from NULL to a timestamp, and change no other column. Dashboard/service role (auth.uid() is null) is unrestricted. Function `security invoker`, `set search_path = ''`-style hardening like migration 015.
- No new hardcoded French strings; all text via `t()` with keys in `fr.json`, `en.json`, `ar.json`.
- Keep existing behavior: Plan 1F.1/1F.2 validation, banner semantics (server errors only in banner), BottomNav layout and test ids.
- Mobile first, then desktop, French then Arabic in browser checks.
- Never add Co-Authored-By lines to commits. Do not write test-account passwords to any file.

## Review Focus

- Own message never increments my badge; a message from the other party does, live, without refresh (Task 6, two browser contexts).
- Opening the conversation clears the badge; a message arriving while the conversation is open does not leave a stale badge (Task 5).
- A user cannot mark a message they sent, a message from someone else's conversation, or change `content` (Task 2, verified live in a rolled-back block).
- Logged-out user: no subscription, no badge, no crash (Task 3).
- Count above 9 shows `9+`; zero shows nothing (Task 4).

---

### Task 1: Clear the banner when switching tabs (Login, Register)

**Files:**
- Modify: `src/pages/Login.jsx`, `src/pages/Register.jsx`
- Test: `src/__tests__/Login.test.jsx`, `src/__tests__/Register.test.jsx`

- [ ] **Step 1: Failing tests.** Login: with `signInWithPassword` mocked to resolve `{ error: { status: 400 } }`, submit valid email+password, see `errors.auth_failed` banner, click the phone tab → the banner text is gone; same from phone tab (mock `signInWithOtp` rejecting with `{ status: 500 }`, `errors.server_unavailable`) back to the email tab. Register: after a server error banner on the email tab (mock `signUp` error 500), switching to the phone tab removes the banner, and the reverse.
- [ ] **Step 2: Run** `npx vitest run src/__tests__/Login.test.jsx src/__tests__/Register.test.jsx` — Expected: FAIL.
- [ ] **Step 3: Implement.** In the tab-switch click handlers of both pages call `setError('')` alongside the existing `resetErrors()`. Register: also clear `success` and the banner when the role changes.
- [ ] **Step 4: Run** the same command — Expected: PASS.
- [ ] **Step 5: Commit** `fix: clear the error banner when switching login/register tabs`

---

### Task 2: Migration 016 — recipients can mark messages as read

**Files:**
- Create: `supabase/migrations/016_messages_mark_read.sql`

**Interfaces:**
- Produces: RLS policy `"Recipients can mark messages read"` on `public.messages` for UPDATE; trigger function `public.restrict_message_update()` and trigger `restrict_message_update` BEFORE UPDATE on `public.messages`.

- [ ] **Step 1: Write the migration** following the style of `015_lock_prestataire_location.sql`. Policy: `for update using (sender_id <> auth.uid() and exists (select 1 from public.conversations c where c.id = conversation_id and (c.client_id = auth.uid() or c.prestataire_id = auth.uid()))) with check (<same predicate>)`. Trigger function (`security invoker`, BEFORE UPDATE): when `auth.uid() is not null`, raise `'messages_read_only'` unless `old.read_at is null and new.read_at is not null` AND every other column of `new` equals `old` (`is not distinct from` per column: `conversation_id, sender_id, content, created_at, is_flagged`). Also add the `messages` table to the realtime publication check already done in 011 (nothing to add).
- [ ] **Step 2: Do NOT apply it.** The controller applies and verifies it on the live project (like 015). Report the file path.
- [ ] **Step 3: Commit** `feat: allow recipients to mark messages as read (migration 016)`

---

### Task 3: `UnreadProvider` context

**Files:**
- Create: `src/context/UnreadContext.jsx`
- Modify: `src/App.jsx` (wrap the app content so Navbar/BottomNav are inside the provider; it must be inside `AuthProvider`, which is in `main.jsx`)
- Test: `src/__tests__/UnreadContext.test.jsx`

**Interfaces:**
- Consumes: `useAuth()` → `{ user }`; `supabase` from `src/supabaseClient`.
- Produces: `UnreadProvider({ children })` and `useUnread(): { count: number, refresh(): Promise<void> }`. `useUnread` outside a provider returns `{ count: 0, refresh: async () => {} }`.

- [ ] **Step 1: Failing tests** (mock `supabase` like other tests do): with a logged-in user and a mocked count query resolving `{ count: 3 }`, a consumer renders `3`; with no user, no query and no channel are created and count is `0`; invoking the captured realtime INSERT callback triggers a new count query and the rendered value updates; on unmount `supabase.removeChannel` is called.
- [ ] **Step 2: Run** — Expected: FAIL.
- [ ] **Step 3: Implement.** Count query: `supabase.from('messages').select('id', { count: 'exact', head: true }).is('read_at', null).neq('sender_id', user.id)`. One channel `unread:${user.id}` with `postgres_changes` handlers for INSERT and UPDATE on `public.messages` (no filter; RLS scopes events), each calling `refresh`. Reset count to 0 on logout. Errors from the query leave the previous count.
- [ ] **Step 4: Run** — Expected: PASS; run the full suite once for the App.jsx change.
- [ ] **Step 5: Commit** `feat: live unread-message count context`

---

### Task 4: `UnreadBadge` and its placement

**Files:**
- Create: `src/components/ui/UnreadBadge.jsx`
- Modify: `src/components/ui/BottomNav.jsx`, `src/components/layout/Navbar.jsx`, `src/locales/{fr,en,ar}.json` (key `nav.unread_messages`, e.g. fr "Messages non lus : {{count}}")
- Test: `src/__tests__/UnreadBadge.test.jsx`, extend `src/__tests__/BottomNav.test.jsx` and `src/__tests__/Navbar.test.jsx`

**Interfaces:**
- Consumes: `useUnread()` from Task 3.
- Produces: `UnreadBadge({ count })` default export: renders nothing when `count <= 0`; otherwise `<span role="status" aria-label=…>` with `count` or `9+`.

- [ ] **Step 1: Failing tests.** Badge: 0 → nothing; 1 → text `1`; 9 → `9`; 12 → `9+`; has `aria-label` containing the count. BottomNav (mock `useUnread` to `{count: 2}`): prestataire sees the badge inside the dashboard link only; client inside the messages link only; logged-out sees none; count 0 shows none. Navbar desktop: same for the dashboard/messages links.
- [ ] **Step 2: Run** — Expected: FAIL.
- [ ] **Step 3: Implement.** Wrap the icon in a `relative` span and position the badge at its top end corner (`absolute -top-1.5 -end-2`), pill `min-w-[1.1rem] h-[1.1rem] px-1 text-[10px] leading-none font-semibold`. Desktop Navbar: badge inline after the link text (`ms-1`).
- [ ] **Step 4: Run** the three test files, then the full suite — Expected: PASS.
- [ ] **Step 5: Commit** `feat: unread badge on dashboard (prestataire) and messages (client) nav items`

---

### Task 5: Mark messages read when the conversation is open

**Files:**
- Modify: `src/pages/Conversation.jsx`
- Test: `src/__tests__/Conversation.test.jsx`

**Interfaces:**
- Consumes: `useUnread().refresh` (Task 3); the `messages` UPDATE policy/trigger (Task 2).

- [ ] **Step 1: Failing tests.** On load, `supabase.from('messages').update({ read_at: <ISO string> })` is called with filters conversation_id = id, `neq sender_id = user.id`, `is read_at null`, then `refresh` is called. When a realtime INSERT arrives from the other party, the same update runs; when the INSERT is from me, it does not. No update when there are no unread incoming messages is NOT required (the filtered update is idempotent).
- [ ] **Step 2: Run** — Expected: FAIL.
- [ ] **Step 3: Implement** a `markRead` helper inside the component (update with `.eq('conversation_id', id).neq('sender_id', user.id).is('read_at', null)`, then `refresh()`), called after the initial fetch and in the INSERT handler when `payload.new.sender_id !== user.id`. Ignore update errors (badge will correct itself on next event).
- [ ] **Step 4: Run** `npx vitest run src/__tests__/Conversation.test.jsx` then the full suite — Expected: PASS.
- [ ] **Step 5: Commit** `feat: mark incoming messages as read while a conversation is open`

---

### Task 6: Real-browser verification and docs

**Files:**
- Create: `docs/testing/2026-12-20-1f3-browser-verification-report.md`
- Modify: `docs/ROADMAP.md` (add "Plan 1F.3 ✅ DONE (2026-12-20)" under 1F.2; note follow-up: unread indicator per conversation in the lists)

- [ ] **Step 1:** With the controller-applied migration live, use two separate Playwright browser contexts (client + prestataire, accounts supplied by the controller in the dispatch, never written to files). Mobile 390x844 FIRST, then desktop; French, then Arabic for the badge position. Cases: other party sends a message → badge appears live (no reload) on the right nav item; own message → no badge on my side; open the conversation → badge clears; message arriving while the conversation is open → badge stays 0; badge position in RTL; Login/Register tab-switch banner clearing.
- [ ] **Step 2:** Write the report (PASS/FAIL/CANNOT-TEST), update the roadmap, commit `docs: Plan 1F.3 verification report and roadmap`.
