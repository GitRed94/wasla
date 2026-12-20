# Plan 1F.3 browser verification report (2026-12-20)

Real browser (Playwright, Chromium), two separate contexts (client + prestataire) against the dev server, live Supabase project with migration 016. Order: mobile 390x844 (FR then AR), then desktop 1280x800 (FR then AR). Test messages prefixed "[TEST]" remain in the shared conversation.

Result: PASS 20 (12 mobile + 8 desktop), FAIL 0, CANNOT-TEST 0. Console errors: desktop 0; mobile console errors were NOT captured (listener lost between tool calls).

## Mobile 390x844

| # | Case | Result | Evidence |
|---|------|--------|----------|
| M1 | Badges at 0 | PASS | On first login both accounts showed legacy unread badges (client 7, prestataire 6): correct on-load counts. After opening the conversation both nav items had no badge (0 `role=status` elements) |
| M2 | Client sends, prestataire on /dashboard: badge "1" without reload | PASS | Badge appeared after 259 ms, aria-label "Messages non lus : 1"; page marker intact (no reload) |
| M3 | Prestataire replies, client on /search: badge "1" live; sender's own badge absent | PASS | Client badge after 259 ms, no reload; sender had 0 badges after sending |
| M4 | Receiver opens conversation: badge clears, persists after reload | PASS | Both sides 0 in conversation and 0 after reload (read_at persisted) |
| M5 | Message arrives while conversation open: no badge | PASS | 8 samples over 4 s all 0 on both sides (both directions); still 0 after navigating away and back; message visible in thread |
| M6 | 10+ messages -> "9+" | PASS | 10 messages sent while prestataire on /dashboard: text "9+", aria-label "Messages non lus : 10" |
| M7 | Layout (FR) | PASS | Nav item height 54 px with and without badge (no layout shift). Icon box x226-246, y798-818; badge x233-254, y792-810 (18 px tall): top-end corner of icon, ends above the label |
| M7-AR | Layout (AR, RTL) | PASS | dir=rtl. Prestataire: icon x139-159, badge x131-152 (badge on the left = opposite side from FR). Client: icon x130-150, badge x122-140. aria-label Arabic ("الرسائل غير المقروءة: 10"). Live AR update on client badge (1) works, sender own badge 0 |
| M8a | Login phone tab: "12ab" -> field error | PASS | "Numéro invalide (ex: +213612345678)" |
| M8b | Login banner cleared on tab switch | PASS | "Échec de la connexion..." (wrong password) gone on email->phone and back; phone banner (valid-format number, OTP fails) gone on phone->email |
| M8c | Register banner cleared on tab switch | PASS | Banner "Cet email est déjà utilisé" (existing email) gone on email->phone and back; phone banner gone on phone->email |
| M9 | Horizontal overflow at 390 px | PASS | scrollWidth 375 <= innerWidth 390 on messages, login and register |

## Desktop 1280x800

| # | Case | Result | Evidence |
|---|------|--------|----------|
| D1 | Badges at 0 | PASS | Badge loaded on page load (client 1 from the AR test), cleared after opening conversation: 0/0 |
| D2 | Live badge on prestataire | PASS | 265 ms, no reload |
| D3 | Live badge on client, sender's own absent | PASS | 263 ms, no reload; sender 0 |
| D4 | Open clears, persists after reload | PASS | 0 in conversation, 0 after reload (both roles) |
| D5 | Message while open: no badge | PASS | 8 samples all 0 both directions; 0 after away/back |
| D6 | "9+" | PASS | 10 messages -> "9+", label "Messages non lus : 10" |
| D7 | Inline badge after link text | PASS | FR: text x909-1016, badge x1020-1038 (4 px gap, same line); navbar link height 20 px unchanged. AR: text x211-284, badge x185-206 (inline end = left in RTL) |
| D8 | Login/register banner cleared on tab switch | PASS | Both pages, both directions (email->phone, phone->email) |

## Notes
- Console errors: the desktop run captured 0 app console errors on both pages. The mobile-run listener was lost between tool calls, so mobile console errors were not recorded (no visible failures seen).
- Screenshots (not in the repo) are in the session scratchpad: m-fr-presta-badge, m-fr-9plus, m-ar-presta-badge, m-ar-client-badge, m-fr-login-banner, m-fr-register-banner, d-fr-presta-badge, d-fr-client-badge, d-fr-9plus, d-ar-presta-badge, d-ar-client-badge.
- Observation: the unread count badge is per account (total), not per conversation; per-conversation indicators are a follow-up.
