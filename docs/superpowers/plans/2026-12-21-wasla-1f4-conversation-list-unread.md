# Plan 1F.4 — Live conversation lists + per-conversation unread badge Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** (1) The last-message preview in the prestataire Dashboard and the client Messages list updates live, without reload. (2) Each conversation row shows a red unread pill with the number of unread messages in that conversation, its text is emphasised, and conversations with unread messages sit at the top of the list.

**Architecture:** `UnreadContext` (Plan 1F.3) already receives every realtime message event. It will additionally expose `byConversation` (map conversation id → unread count) and `version` (a number bumped, debounced, on every message event). `Dashboard` and `Messages` read both: they refetch their list when `version` changes, show the pill from `byConversation`, and sort unread-first. This removes the Dashboard's own unfiltered `messages` channel (the likely source of the stale preview) and gives the client Messages page, which has no realtime at all, the same behaviour.

**Tech Stack:** React 19, Vite, Tailwind 4, react-i18next (fr/en/ar), Supabase (RLS, Realtime), Vitest + Testing Library.

**Spec:** User request of 2026-12-21: "l'aperçu ne s'affiche pas, à corriger" and "une pastille sur le message en question, si j'ai différents chats je sais avec qui il y a un non lu, et il serait placé au-dessus de la pile."

## Global Constraints

- Unread = `messages.read_at is null and sender_id <> me` (RLS limits rows to my conversations). Own messages never count.
- `count` (the nav badge total) keeps its value and behaviour; it becomes the sum over `byConversation`.
- Per-conversation pill: red (`bg-red-600 text-white`), the number or `9+` above 9, hidden at 0, RTL-safe (logical classes), screen-reader label with the real count (reuse `UnreadBadge`, no `role="status"`).
- Sort order of rows: conversations with unread first; inside each group, most recent last message first; a conversation without messages sorts by `created_at`.
- Keep the 1F.3 realtime guarantees: stale/out-of-order guard, own-message events do not trigger a COUNT refresh, bursts coalesced (200 ms trailing), resync on `SUBSCRIBED`. The list `version` bump IS triggered by own-message events too (a sent message changes the preview, e.g. from another device).
- No new hardcoded strings; keys in `fr.json`, `en.json`, `ar.json` if any are added.
- Mobile first, then desktop; French, then Arabic for the pill position.
- Never add Co-Authored-By lines to commits. Do not write test-account passwords to any file.

## Review Focus

- A message arriving while the list is open: preview and pill update live, order changes (unread to the top). Pinned in Tasks 2, 3 and 4.
- Two conversations, only the second has unread: it renders first; reading it puts it back by recency. Pinned in Task 3.
- The sender's own list updates the preview of their sent message but shows no pill. Pinned in Task 3.
- No refetch loop: the list effect must not re-run endlessly (`version` and a stable `user.id` are the only dependencies). Pinned in Tasks 2 and 3.
- A conversation with zero messages (client opened contact, nothing sent yet) still renders and does not crash the sort. Pinned in Task 3.

---

### Task 1: Find why the Dashboard preview does not update

**Files:**
- Read: `src/pages/Dashboard.jsx` (realtime channel `dashboard:${user.id}`), `src/context/UnreadContext.jsx`
- Create: `docs/testing/2026-12-21-dashboard-preview-diagnosis.md`

- [ ] **Step 1:** With the dev server and two Playwright contexts (prestataire on `/dashboard`, client sending a message; accounts supplied by the controller, never written to files), reproduce: badge updates but the preview text does not. Log in the page: does the Dashboard channel's INSERT callback fire (`console.log` added temporarily and removed), does `fetchData` run, does it return the new message (`messages` nested select), is the list re-rendered?
- [ ] **Step 2:** Write the diagnosis (what fires, what does not, the root cause in one paragraph) in the file above. If the root cause is NOT the subscription (for example a query, ordering or rendering problem), say so: Task 3 must then fix that cause in addition to the design change.
- [ ] **Step 3: Commit** `docs: diagnose stale dashboard preview`

---

### Task 2: `UnreadContext` exposes `byConversation` and `version`

**Files:**
- Modify: `src/context/UnreadContext.jsx`
- Test: `src/__tests__/UnreadContext.test.jsx`

**Interfaces:**
- Produces: `useUnread(): { count: number, byConversation: Record<string, number>, version: number, refresh(): Promise<void> }`. Outside a provider: `{ count: 0, byConversation: {}, version: 0, refresh: async () => {} }`.

- [ ] **Step 1: Failing tests.** (a) With a mocked query resolving rows `[{conversation_id:'a'},{conversation_id:'a'},{conversation_id:'b'}]`, `byConversation` is `{a:2,b:1}` and `count` is `3`. (b) The count query selects `conversation_id` rows with `.is('read_at', null).neq('sender_id', userId)` (no `head`). (c) An INSERT event from ANOTHER user bumps `version` and refreshes the counts; an INSERT/UPDATE event whose `payload.new.sender_id` is the current user bumps `version` but does NOT run the count query; bursts of events produce one `version` bump after the 200 ms debounce. (d) logout resets `byConversation` to `{}` and `version` keeps increasing (never decreases). (e) All existing UnreadContext behaviours stay green (stale guard, resync on SUBSCRIBED, cleanup).
- [ ] **Step 2: Run** `npx vitest run src/__tests__/UnreadContext.test.jsx` — Expected: FAIL.
- [ ] **Step 3: Implement.** Replace the head-count query with `select('conversation_id')` and compute the map and the total client-side; keep the sequence guard. In the realtime handler: always schedule the debounced work, which bumps `version` and, unless the event was own-message only, refreshes counts. Context value stays memoised; `refresh` identity stays stable.
- [ ] **Step 4: Run** the file and the other context-dependent tests (`BottomNav`, `Navbar`, `Conversation`) — Expected: PASS (adapt their `useUnread` mocks to the new shape).
- [ ] **Step 5: Commit** `feat: expose per-conversation unread counts and a list version from UnreadContext`

---

### Task 3: Dashboard and Messages rows — pill, emphasis, unread-first order, live refetch

**Files:**
- Modify: `src/pages/Dashboard.jsx`, `src/pages/Messages.jsx`, `src/components/ui/UnreadBadge.jsx` (optional `className` prop; default keeps the nav's absolute positioning)
- Test: `src/__tests__/Dashboard.test.jsx`, `src/__tests__/Messages.test.jsx`, `src/__tests__/UnreadBadge.test.jsx`

**Interfaces:**
- Consumes: `useUnread()` from Task 2.
- Produces: pure helper `sortConversations(conversations, byConversation)` exported from a new file `src/data/conversations.js` (unit-tested): returns a new array, unread first, then by last message time (or `created_at`) descending; tolerates `messages` undefined or empty.

- [ ] **Step 1: Failing tests.** Helper: unread-first, recency inside groups, empty `messages` and `created_at` fallback, input not mutated. Dashboard and Messages (mock `useUnread` with a controllable `byConversation`/`version`): a row with unread N shows the pill (visible text `N`, sr-only label with the real count) and emphasised text (`font-semibold`), a row without shows nothing; the rendered order follows the helper; changing `version` (rerender) triggers a second list fetch whose new last message text is displayed (the live-preview regression test); the Dashboard no longer subscribes to a `messages` channel (assert `supabase.channel` is not called with an unfiltered `messages` listener; the `conversations` INSERT subscription remains).
- [ ] **Step 2: Run** the three test files — Expected: FAIL.
- [ ] **Step 3: Implement.** Both pages: effect depends on `[user.id, version]` and refetches (without flashing the full-page loader after the first load); rows sorted via `sortConversations`; the pill sits at the row's end before the time, `UnreadBadge` with a `className` that makes it static/inline; remove the Dashboard `messages` realtime listener. If Task 1 found a different root cause, fix it here too and add its regression test.
- [ ] **Step 4: Run** the three files then the full `npm test` — Expected: PASS.
- [ ] **Step 5: Commit** `feat: unread pill, unread-first order and live preview in conversation lists`

---

### Task 4: Real-browser verification and docs

**Files:**
- Create: `docs/testing/2026-12-21-1f4-browser-verification-report.md`
- Modify: `docs/ROADMAP.md` (add "Plan 1F.4 ✅ DONE", note the Task 1 diagnosis)

- [ ] **Step 1:** Two separate Playwright contexts (client + prestataire; accounts supplied by the controller, not written to files). Mobile 390x844 FIRST, then desktop; French, then Arabic for the pill position. Cases: prestataire on `/dashboard`, client sends a message: preview text and pill update live without reload and the row moves to the top; client on `/messages`, prestataire replies: same on the client side; with two conversations (create or reuse one with another test prestataire if a second test conversation exists, otherwise CANNOT-TEST and rely on unit tests for ordering) the unread one is on top; opening it clears the pill and the order falls back to recency; the sender's own list shows the new preview but no pill; no horizontal overflow at 390px; app console errors captured across calls.
- [ ] **Step 2:** Write the report (PASS / FAIL / CANNOT-TEST, no credentials), update the roadmap.
- [ ] **Step 3: Commit** `docs: Plan 1F.4 verification report and roadmap`
