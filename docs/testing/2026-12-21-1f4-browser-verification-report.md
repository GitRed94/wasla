# Plan 1F.4 browser verification report (2026-12-21)

Real browser (Playwright, Chromium), dev server on port 5195, two separate browser contexts (one client, one prestataire), live Supabase project. Order: mobile 390x844 (French, then Arabic), then desktop 1280x800 (French). Test messages are prefixed `[TEST] 1f4` and remain in the database.

## Important caveat: the "recipient is marked read at once" observation

For the client side, a message sent by the prestataire was marked read in the database within roughly one second of its insertion, before the client list's unread refetch could count it (the unread query returned `[]` while the pill never appeared). Neither of my two browser contexts sent that update (no PATCH from either, confirmed through request logging), so some other session is marking the client's incoming messages read immediately (a client session with the shared conversation open somewhere else, or the documented "marked read while the tab is hidden" limitation). I could not identify it. The prestataire side is not affected (client messages stayed unread until the prestataire opened the conversation).

Workaround used, and therefore the limit of what was proven: for the "prestataire replies, client list gets a pill" cases (5), the preview change and the re-ordering were observed live from the real INSERT event. The pill itself was then produced by setting `read_at = null` on that one `[TEST]` message through SQL; the client list showed the pill live through the resulting UPDATE event, without reload. The pill on a real INSERT for the client side is therefore marked CANNOT-TEST (a separate line below), not PASS.

## Results

Row counts: PASS 23, FAIL 0, CANNOT-TEST 2 (25 case lines; the two CANNOT-TEST lines, 5b and D-5b, are the same limitation on mobile and desktop). Console capture worked (a probe `console.error` was recorded as a positive control) and recorded no app console error and no page error across all contexts and reloads.

### Mobile 390x844, French

| # | Case | Result | Evidence |
|---|------|--------|----------|
| 1 | Both logged in, shared conversation opened on both sides | PASS | Prestataire row and client row both reachable; existing unread cleared |
| 2 | Client sends message 1, Dashboard row updates live | PASS | Preview "[TEST] 1f4 live preview 1", pill "1", sr-only "Messages non lus : 1", no reload. Latency 1032 ms. Only one row exists on the Dashboard, so "first in list" is trivially true (not independently tested there) |
| 3 | Second message makes the pill 2 | PASS | Pill "2", preview updated. Latency 738 ms |
| 4 | Sender's own list shows "Vous: " preview, no pill | PASS | "Vous: [TEST] 1f4 live preview 2", no pill, no bold |
| 5a | Prestataire reply updates client row preview and moves it to top (above a more recent other conversation), live | PASS | Order before: Yacine, Presta1; after: Presta1, Yacine. Latency 796 ms |
| 5b | Pill "1" appears on that row live (real INSERT) | CANNOT-TEST | Message already marked read by another session before the refetch (see caveat) |
| 5c | Pill "1" + bold appears live (via UPDATE, `read_at` reset by SQL) | PASS | "Messages non lus : 1", 3 font-semibold elements, Presta1 stays first while a newer message exists in the other conversation |
| 6 | Opening the conversation and going back clears the pill, order by recency | PASS | After: Yacine, Presta1, no pill, no bold |
| 7a | No horizontal overflow | PASS | scrollWidth 390, innerWidth 390 on both lists |
| 7b | Pill does not overlap the date | PASS | Screenshot reviewed; pill sits left of the date with a gap |
| 7c | Row text bold only when unread | PASS | 0 bold elements on read rows, 3 on unread rows |
| 8 | No app console or page errors | PASS | Capture empty |

### Mobile 390x844, Arabic (switched after load with the visible toggle)

| # | Case | Result | Evidence |
|---|------|--------|----------|
| AR-1 | Dashboard row live update with pill | PASS | Row "[TEST] 1f4 ar live 1", pill "1", sr-only "الرسائل غير المقروءة: 1". Latency 967 ms |
| AR-2 | Layout mirrored consistently | PASS | `dir=rtl`; avatar on the right, pill and date on the left, pill next to the date, no overlap; no horizontal overflow (390/390) |
| AR-3 | Client list pill, bold only when unread (via UPDATE, SQL reset) | PASS | Pill "1" with Arabic sr-only text, bold on the unread row only |
| AR-4 | Sender's own row | PASS | "أنت: ..." prefix, no pill |

Odd finding (pre-existing, not 1F.4): the date stays French ("21 déc.") in the Arabic interface.

### Desktop 1280x800, French

| # | Case | Result | Evidence |
|---|------|--------|----------|
| D-2 | Dashboard preview and pill "1" live | PASS | Latency 993 ms |
| D-3 | Second message: pill "2", preview updated | PASS | Pill "2" within the 8 s wait |
| D-4 | Own list: "Vous: " prefix, no pill | PASS | No pill, no bold |
| D-5a | Reply moves the row to top live | PASS | Order before: Yacine, Presta1; after: Presta1, Yacine. Latency 782 ms |
| D-5b | Pill on real INSERT | CANNOT-TEST | Same caveat as mobile |
| D-5c | Pill and bold appear via UPDATE | PASS | Pill "1" with bold; navbar Messages badge also shows 1 |
| D-6 | Unread-first, then clear on open | PASS | With a newer other-conversation message, Presta1 (unread) stays first; after opening and going back: Yacine, Presta1, no pill |
| D-7 | No horizontal overflow | PASS | 1280/1280 |
| D-8 | No app console or page errors | PASS | Capture empty |

## Latency (send to preview visible in the other session, polled every 40 ms)

Mobile French: 1032 ms, 738 ms (Dashboard), 796 ms (client list). Mobile Arabic: 967 ms. Desktop: 993 ms (Dashboard), 782 ms (client list). All under about 1 s, includes the 200 ms coalescing delay and the network round trip.

## Screenshots

Kept outside the repository, in the session scratchpad (mobile and desktop list views with pills, Arabic mirrored views).
