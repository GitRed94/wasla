# Diagnosis: Dashboard last-message preview does not update live

Date: 2026-12-21. Method: Playwright, two browser contexts (prestataire on /dashboard, client sending), 390x844, dev server on :5195, Realtime websocket frames and REST responses captured.

## Root cause

The Dashboard realtime channel never subscribes. It declares a `postgres_changes` binding on the `conversations` table, but `public.conversations` is NOT in the `supabase_realtime` publication (the publication contains only `messages`). Supabase Realtime rejects the whole channel join with `Unable to subscribe to changes with given parameters ... table: conversations, filters: prestataire_id=eq...`, so the `messages` INSERT binding on the same channel is dead too. No callback fires and `fetchData` is never re-run. The nav badge works because `UnreadContext` uses its own channel that binds only `messages` (INSERT/UPDATE), which is published. The subscription code itself (handler order, channel naming, StrictMode double-subscribe) is not the cause.

## Evidence

1. Does the websocket receive the INSERT on the Dashboard channel? No. The `realtime:dashboard:<uid>` join returned a `system` frame with `status: error` and the message above (at load, and again on the StrictMode re-join). The only `postgres_changes` INSERT frame with the new message arrived on `realtime:unread:<uid>` (about 11.8 s into the run, right after the send).
2. Does the Dashboard refetch `/rest/v1/conversations?select=...messages...` afterwards? No. 0 refetches in the 6 s after the client sent. Only the two initial loads occurred (StrictMode double effect).
3. Does a refetch contain the new message? Not applicable live, but a manual reload (a fresh fetch) returned the new message `[TEST] 1f4 diag B`, so the query, nesting and `getLastMsg` ordering are correct.
4. Is the DOM preview updated? No: the row stayed on "ok" while the nav badge went 1 to 2. After a reload the row showed "[TEST] 1f4 diag B". Cause: no event reaches the Dashboard (see 1).

DB check: `select tablename from pg_publication_tables where pubname='supabase_realtime'` returns only `messages`.

## Ruled out

Channel name collision (dashboard vs unread topics differ), handlers registered after subscribe (they are registered before), `getLastMsg` ordering, `loading` state, race between event and row visibility (no event at all).

## Recommended fix

Do not depend on a `conversations` binding for the preview. Preferred: in the planned design, have Dashboard and Messages refetch on a version counter exposed by `UnreadContext` (bumped on every `messages` INSERT/UPDATE it already receives on its working channel), and remove the Dashboard's own `dashboard:` channel. This fixes the problem as long as that channel remains `messages`-only. If a live "new conversation" row is also wanted, additionally add `conversations` to the publication (`alter publication supabase_realtime add table conversations;` via a migration). Note the unfiltered `messages` binding relies on RLS to limit events to the user's own conversations.

## Side effect of the test

Two test messages were inserted by the client account: `[TEST] 1f4 diag ...` in a conversation with another prestataire (first run, wrong row clicked) and `[TEST] 1f4 diag B` in the shared conversation.
