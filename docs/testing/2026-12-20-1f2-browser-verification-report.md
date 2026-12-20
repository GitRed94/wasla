# Plan 1F.2 - Real-browser verification report (2026-12-20)

Branch `feat/1f2-field-validation`, Vite dev server on http://localhost:5173, Playwright (Chromium).
Order: mobile 390x844 first, then desktop 1280x800; in each, French then Arabic (RTL, switched with the FR/AR/EN switcher).
Only empty-field and invalid-format submits were used. No login, no account registration, no real password (a dummy "x" / "abc" was typed only to reach client-side validation).

Checks per case: red border (computed border colour red-500), `aria-invalid="true"`, message under the right field with `role="alert"`, focus target, error clears on typing (and only that field's error), RTL direction in Arabic, no horizontal overflow at 390px.

## Results

| # | Case | 390 FR | 390 AR | 1280 FR | 1280 AR |
|---|------|--------|--------|---------|---------|
| 1 | /login email: empty submit flags email AND password, red border, message under each, focus on email | PASS | PASS | PASS | PASS |
| 2 | /login email: typing in email clears only the email error (password keeps its error) | PASS | PASS | PASS | PASS |
| 3 | /login email: "abc" + dummy password -> invalid-email message under email only, focus on email | PASS | PASS | PASS | PASS |
| 4 | /login phone tab: empty submit -> error under phone, focus on phone, clears on typing | PASS | PASS | PASS | PASS |
| 5 | /register (client) email tab: empty submit -> errors under email and password, focus on email, typing in email clears only it | PASS | PASS | PASS | PASS |
| 6 | /register email tab: valid email + weak password -> rules message under password only, focus on password | PASS | PASS | PASS | PASS |
| 7 | /register phone tab: empty submit -> error under phone, focus on phone, clears on typing | PASS | PASS | PASS | PASS |
| 8 | No horizontal overflow (scrollWidth <= innerWidth) on all error states | PASS | PASS | n/a | n/a |
| 9 | Arabic: messages in Arabic, `direction: rtl`, page `dir=rtl` | n/a | PASS | n/a | PASS |
| 10 | No app console errors during the runs | PASS | PASS | PASS | PASS |
| 11 | /register step 2 (authenticated new account) | CANNOT-TEST | CANNOT-TEST | CANNOT-TEST | CANNOT-TEST |

Case 11 needs a freshly created authenticated account; covered by unit tests, no accounts were created.

Messages observed: FR "Ce champ est requis", "Email invalide", "Le mot de passe ne respecte pas les règles ci-dessus"; AR "هذا الحقل مطلوب", "بريد إلكتروني غير صالح", "كلمة المرور لا تستوفي الشروط أعلاه".

Counts: 36 PASS (applicable cells of cases 1-10), 0 FAIL, 4 CANNOT-TEST.

## Odd findings (not failures of this plan)
- In Arabic, the password-rules checklist under the register password field is still in French ("caractères minimum 8", "Une majuscule", ...). Pre-existing untranslated strings (already listed in the roadmap follow-ups).
- One console error seen during the session, `400` from Supabase `/auth/v1/token?grant_type=refresh_token`, comes from a stale stored session in the shared Playwright profile, not from the app code under test.
- Language selection is not persisted across a full page reload (page reverts to French), so the Arabic runs re-selected AR after each navigation.

## Screenshots
Saved outside the repo (scratchpad): `<viewport>-<FR|AR>-login-empty`, `login-bademail`, `login-phone-empty`, `reg-empty`, `reg-weak`, `reg-phone-empty` (.png). Reviewed visually: 390 AR reg-weak and 1280 FR login-empty show red borders and messages directly under the fields.
