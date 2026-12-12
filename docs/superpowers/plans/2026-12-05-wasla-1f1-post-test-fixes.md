# Wasla Plan 1F.1 — Post-Test Fixes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix the findings from the 2026-12-05 manual run of the Plan 1F checklist (user findings #1, #2, #3, #4, #5-minimal, #6) before the 1G redesign starts.

**Architecture:** Small, independent UI fixes in existing components, plus one DB trigger that locks a prestataire's wilaya, commune and years of experience once set. No new pages. The admin-validation workflow for changing these fields is out of scope (future plan).

**Tech Stack:** React, react-router-dom, react-i18next, Tailwind, lucide-react, Supabase (Postgres migrations), Vitest + Testing Library (`npm test`).

**Spec:** No separate spec. Source is the user's findings list, saved in memory `project-wasla-1f-test-results`, and the Plan 1F spec `docs/superpowers/specs/2026-08-04-wasla-design-overhaul-design.md`.

## Global Constraints

- UI copy lives in `src/locales/{fr,en,ar}.json`. Every new key must exist in all three files.
- Reuse existing keys where they fit: `errors.required`, `errors.invalid_email`, `errors.invalid_phone`, `errors.auth_failed`, `errors.generic`.
- Icons come from `lucide-react`. No emoji for new UI.
- Existing tests must keep passing (74 at the end of 1F). Run `npm test` before every commit.
- Never add a `Co-Authored-By` line to any commit (user rule, overrides any default).
- DB changes go in a new numbered file under `supabase/migrations/` (next number is `015`), applied with the Supabase MCP `apply_migration`.

## Review Focus

- Login with the email field holding only spaces: expect the "required" error, not a server call.
- Login while Supabase is waking from free-tier auto-pause (HTTP 5xx, or fetch rejects): expect a visible "service unavailable, retry in a minute" message, not silence.
- Phone-only account on the Mon Compte tab: the new password toggle must still show the existing `account.no_email` message, not the toggle.
- Prestataire who edits the profile form with locked fields: saving other fields (bio, name) must still succeed, and the upsert must not fail on the trigger.
- Arabic/RTL: the new sign-out icon in the mobile header must not overlap the language switcher.

---

### Task 1: Fix "ci-dessous" wording (finding #6)

**Files:**
- Modify: `src/locales/fr.json:181`, `src/locales/en.json:181`, `src/locales/ar.json:181`
- Test: `src/__tests__/PasswordChangeForm.test.jsx`

**Interfaces:**
- Produces: nothing. Pure copy change to key `account.password_rules_not_met`.

The rules list is rendered above the error message, so the text must point up.

- [ ] **Step 1: Write the failing test** in `PasswordChangeForm.test.jsx`: `test('rules error message says the rules are above', ...)`. Submit a weak new password (`'abc'`), then assert `screen.getByText(/ci-dessus/i)` is in the document and `screen.queryByText(/ci-dessous/i)` is null.
- [ ] **Step 2: Run** `npx vitest run src/__tests__/PasswordChangeForm.test.jsx`. Expected: the new test FAILS.
- [ ] **Step 3: Change the three locale values.** fr: `"Le mot de passe ne respecte pas les règles ci-dessus"`. en: `"Password doesn't meet the rules above"`. ar: replace `أدناه` with `أعلاه`.
- [ ] **Step 4: Run** the same command. Expected: PASS.
- [ ] **Step 5: Commit** `fix: password rules message points to rules above`.

---

### Task 2: Login form validation and visible server errors (finding #2)

**Files:**
- Modify: `src/pages/Login.jsx`, `src/locales/{fr,en,ar}.json` (add `errors.server_unavailable`)
- Test: `src/__tests__/Login.test.jsx`

**Interfaces:**
- Produces: `errors.server_unavailable` (fr: `"Le service est momentanément indisponible. Réessayez dans une minute."`), reused by Task 3.
- Produces in `Login.jsx`: `const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/` and `function authErrorKey(error): string`, returning `'errors.server_unavailable'` when `error.status >= 500` or the error has no status (network failure), else `'errors.auth_failed'`.

Cause today: `<input type="email" required>` relies on the browser's native bubble, which does not show reliably on mobile, and the 500 case shows the generic auth message or nothing.

- [ ] **Step 1: Write failing tests** in `Login.test.jsx`, one per case, each asserting the message is visible AND `signInWithPassword` was not called where noted:
  - `test('empty email shows required error and does not call supabase')`
  - `test('email without @ shows invalid email error and does not call supabase')`
  - `test('email of only spaces shows required error')`
  - `test('empty password shows required error and does not call supabase')`
  - `test('server 500 shows server unavailable message')` (mock resolves `{ error: { status: 500 } }`)
  - `test('thrown network error shows server unavailable message')` (mock rejects)
  - `test('wrong credentials still shows auth_failed')` (mock resolves `{ error: { status: 400 } }`)
  - `test('phone tab: empty phone shows required error')`
  - `test('phone tab: empty otp shows required error')`
- [ ] **Step 2: Run** `npx vitest run src/__tests__/Login.test.jsx`. Expected: new tests FAIL.
- [ ] **Step 3: Implement.** Add `noValidate` to the three `<form>` elements. In `handleEmailLogin`: trim email, return `errors.required` if empty, `errors.invalid_email` if it fails `EMAIL_REGEX`, `errors.required` if password empty, all before `setLoading(true)`. In `handleSendOtp` add an empty-phone check using `errors.required` before the regex check. In `handleVerifyOtp` check an empty otp. Replace the three `errors.auth_failed` branches with `t(authErrorKey(error))`, and make the `catch` blocks use `errors.server_unavailable`. Also set `aria-invalid` on the offending input.
- [ ] **Step 4: Run** `npx vitest run src/__tests__/Login.test.jsx`. Expected: all PASS.
- [ ] **Step 5: Commit** `fix: login shows validation and server errors visibly`.

---

### Task 3: Same validation pass on Register (finding #2, "other cases")

**Files:**
- Modify: `src/pages/Register.jsx` (forms at lines ~246, 372, 491, 539, 561), reuse `errors.*` keys
- Test: `src/__tests__/Register.test.jsx`

**Interfaces:**
- Consumes: `errors.server_unavailable` from Task 2.
- Produces: nothing new.

Register already validates most fields in JS, but its `<input type="email" required>` (line ~498) and `required` attributes on the other inputs let the browser intercept the submit first, so the JS messages never show.

- [ ] **Step 1: Write failing tests** in `Register.test.jsx`: `test('email register: empty email shows required error')`, `test('email register: email without @ shows invalid email error')`, `test('email register: empty password shows an error and does not call supabase')`, `test('otp step: empty code shows required error')`.
- [ ] **Step 2: Run** `npx vitest run src/__tests__/Register.test.jsx`. Expected: new tests FAIL.
- [ ] **Step 3: Implement.** Add `noValidate` to all five forms. In `handleEmailRegister` add email-empty, email-format (same regex as Task 2, move it to `src/data/validation.js` exporting `EMAIL_REGEX` and import it in both pages) and password-empty checks before the existing rules check. In `handleVerifyOtp` check an empty code. In `classifyError` map 5xx and status-less errors to `errors.server_unavailable` if it does not already.
- [ ] **Step 4: Run** `npx vitest run src/__tests__/Register.test.jsx src/__tests__/Login.test.jsx`. Expected: all PASS.
- [ ] **Step 5: Commit** `fix: register forms validate in JS instead of native bubbles`.

---

### Task 4: Sign-out icon in the mobile header (finding #1)

**Files:**
- Modify: `src/components/layout/Navbar.jsx` (mobile header, lines ~75-79)
- Test: create `src/__tests__/Navbar.test.jsx`

**Interfaces:**
- Consumes: `useAuth()` → `{ user, profile, signOut }`, existing `handleSignOut` in `Navbar.jsx`.
- Produces: nothing.

Decision: put sign-out in the **top mobile header**, not the BottomNav. The BottomNav is the thumb zone and a 5th tab invites accidental sign-outs. The desktop navbar already has it. The profile page button stays.

- [ ] **Step 1: Write failing tests** in `Navbar.test.jsx` (mock `useAuth`, wrap in `MemoryRouter` and `I18nextProvider`): `test('logged-in user sees a sign-out button in the mobile header')` (query by role button, name `Déconnexion`, within the `sm:hidden` header), `test('clicking it calls signOut and navigates home')`, `test('logged-out visitor sees no sign-out button')`.
- [ ] **Step 2: Run** `npx vitest run src/__tests__/Navbar.test.jsx`. Expected: FAIL.
- [ ] **Step 3: Implement.** In the mobile header, render a `<button aria-label={t('nav.logout')}>` with `LogOut` icon (size 20, min 44px touch target) before `LanguageSwitcher`, only when `user` is set, wired to `handleSignOut` and `disabled={signingOut}`. Keep RTL-safe with `gap-*`, not left/right margins.
- [ ] **Step 4: Run** `npx vitest run src/__tests__/Navbar.test.jsx src/__tests__/BottomNav.test.jsx`. Expected: PASS.
- [ ] **Step 5: Commit** `feat: sign-out icon in mobile header`.

---

### Task 5: Collapsible password form (finding #4)

**Files:**
- Modify: `src/components/ui/PasswordChangeForm.jsx`, `src/locales/{fr,en,ar}.json` (add `account.cancel`)
- Test: `src/__tests__/PasswordChangeForm.test.jsx`

**Interfaces:**
- Produces: `PasswordChangeForm({ userEmail })` keeps the same props. New internal state `open: boolean`, default `false`.

When closed, only a button labelled `account.change_password` is shown. Clicking it reveals the three fields plus a cancel button (`account.cancel`, fr `"Annuler"`) that closes and clears the fields. After a successful change the form closes itself after the success message.

- [ ] **Step 1: Write failing tests:** `test('fields are hidden until the change-password button is clicked')`, `test('cancel hides the fields and clears typed values')`, `test('form closes after successful update')`. Update the existing `fillAndSubmit` helper to click the toggle first.
- [ ] **Step 2: Run** `npx vitest run src/__tests__/PasswordChangeForm.test.jsx`. Expected: new tests FAIL.
- [ ] **Step 3: Implement** the `open` state. The toggle button uses `variant="secondary"`. The existing submit button inside the form keeps its label but the page-level toggle and the in-form submit must be distinguishable in tests (give the toggle `aria-expanded`).
- [ ] **Step 4: Run** `npm test`. Expected: all PASS, including `MonProfil.test.jsx` and `MonProfilClient.test.jsx`. Fix any of those that open the form directly. The phone-only `account.no_email` branch in both pages is untouched.
- [ ] **Step 5: Commit** `feat: password change form collapsed behind a button`.

---

### Task 6: Firefox mobile viewport height (finding #3)

**Files:**
- Modify: `src/pages/Conversation.jsx:81`, `src/App.jsx:27`, `src/pages/Login.jsx:76`, `src/pages/Register.jsx` (lines 239, 365, 444)
- Test: `src/__tests__/Conversation.test.jsx`

**Interfaces:**
- Produces: nothing.

Cause: `100vh` on mobile browsers equals the height with the URL bar hidden, so the bottom (Enregistrer button, message input) sits under the bar. Replace with `dvh` (dynamic viewport height), keeping `vh` as the fallback for old browsers.

- [ ] **Step 1: Write the failing test** in `Conversation.test.jsx`: `test('conversation container uses dynamic viewport height')`, asserting the `main` element's className contains `100dvh` and not `100vh`. jsdom does not compute layout, so the class assertion is the only automated check.
- [ ] **Step 2: Run** `npx vitest run src/__tests__/Conversation.test.jsx`. Expected: FAIL.
- [ ] **Step 3: Implement.** In `Conversation.jsx` change both calc values to `dvh`. Replace every `min-h-screen` listed above with `min-h-dvh` (Tailwind ≥3.4 ships it; if `npm ls tailwindcss` shows an older version, use `min-h-[100dvh]`). Add a one-line comment in `index.css` only if a global fallback is needed.
- [ ] **Step 4: Run** `npm test`. Expected: PASS.
- [ ] **Step 5: Manual check (cannot be automated).** On a real Firefox mobile: `/mon-profil-presta` shows the Enregistrer button without scrolling the URL bar away, and an open conversation shows its input bar. Record the result in the PR description.
- [ ] **Step 6: Commit** `fix: use dynamic viewport height so mobile URL bar does not hide content`.

---

### Task 7: Lock wilaya, commune and years of experience for prestataires (finding #5, minimal)

**Files:**
- Create: `supabase/migrations/015_lock_prestataire_location.sql`
- Modify: `src/pages/MonProfil.jsx` (fields at lines ~243-275, upsert at ~118-128), `src/locales/{fr,en,ar}.json` (add `profile_setup.location_locked`)
- Test: `src/__tests__/MonProfil.test.jsx`

**Interfaces:**
- Produces in DB: trigger function `public.lock_prestataire_location()` on `before update` of `public.prestataire_profiles`.
- Produces in UI: new state `fieldsLocked: boolean` in `MonProfil.jsx`, true when the loaded row already has a non-empty `wilaya` and `commune`.

Rules, decided with the user on 2026-12-05 after comparing Airbnb (address locked after first booking) and Upwork (country change requires verification):
- A prestataire sets wilaya, commune and years of experience **once** at registration or first save.
- After that they are read-only for the prestataire. Changing them needs an admin (done in the Supabase dashboard for now, no UI).
- Trigger: when `auth.uid()` is not null (a logged-in user, not the dashboard or service role) and the OLD value of `wilaya`, `commune` or `years_experience` is not null and differs from NEW, raise exception `'location_locked'`. Setting a previously null `years_experience` is allowed.
- Client profiles (`profiles.wilaya`) are not locked in this plan.

- [ ] **Step 1: Write failing UI tests** in `MonProfil.test.jsx`: `test('existing profile shows wilaya, commune and years of experience as read-only')` (no editable input or select for them, locked hint visible), `test('new profile without wilaya still lets the user choose them')`, `test('saving a locked profile still upserts the other fields')` (assert the upsert payload's `wilaya` and `commune` equal the loaded values).
- [ ] **Step 2: Run** `npx vitest run src/__tests__/MonProfil.test.jsx`. Expected: new tests FAIL.
- [ ] **Step 3: Implement the UI.** When `fieldsLocked`, render wilaya, commune and years of experience as plain text rows with a `Lock` icon and the `profile_setup.location_locked` hint (fr: `"Pour modifier votre zone ou votre expérience, contactez le support Wasla."`), and skip the required-field check for them. Keep sending the unchanged values in the upsert so a new profile still works.
- [ ] **Step 4: Write the migration** `015_lock_prestataire_location.sql` with the trigger described above, `security invoker`, `set search_path = public`.
- [ ] **Step 5: Verify the trigger on the live project** with `mcp__supabase__execute_sql`, inside a transaction that is rolled back: (a) as a real user JWT, updating `wilaya` on a profile that already has one fails with `location_locked`; (b) updating `bio` succeeds; (c) the same wilaya update with `auth.uid()` null (dashboard) succeeds. Report the actual output.
- [ ] **Step 6: Run** `npm test`. Expected: PASS.
- [ ] **Step 7: Commit** `feat: lock prestataire wilaya, commune and experience after first save`.

---

### Task 8: Whole-branch verification

**Files:** none modified, unless a defect is found.

- [ ] **Step 1: Run** `npm test` and `npm run lint` (if the script exists). Expected: all tests pass, no new lint errors.
- [ ] **Step 2: Browser pass with Playwright, mobile viewport (390x844) FIRST, then desktop, FR then Arabic/RTL** (two separate browser contexts, accounts from the 1F test run): empty and invalid login messages, mobile-width header sign-out, password toggle, locked fields on `/mon-profil-presta`, messaging still works in both directions.
- [ ] **Step 3: Update `docs/ROADMAP.md`:** mark 1F.1 complete, add the follow-up item "Admin workflow to change a prestataire's wilaya, commune and experience (requests table + admin screen)", and note finding #7 (send error) is being monitored, most likely free-tier auto-pause.
- [ ] **Step 4: Commit** `docs: mark Plan 1F.1 complete in roadmap`.
