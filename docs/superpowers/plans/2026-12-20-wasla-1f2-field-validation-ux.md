# Plan 1F.2 — Per-field validation UX Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** On Login and Register, every invalid field gets a red border and its own message directly under it, so the user knows exactly which field is wrong.

**Architecture:** A small hook `useFieldErrors` holds `{ [fieldId]: message }`, validates all fields at once, and focuses the first invalid one. A tiny `FieldError` component and an `inputClass(invalid)` helper render the message and the red border. Server errors (network down, email already used, too many attempts) stay in the existing top banner; validation errors move under their field.

**Tech Stack:** React 19, Vite, Tailwind CSS 4, react-i18next (fr/en/ar), Vitest + Testing Library.

**Spec:** User feedback of 2026-12-20, recorded in `docs/ROADMAP.md` ("Feedback from the user's real-phone test of 1F.1"): "on voit un message en haut des deux champs disant 'Ce champ est requis', on ne sait même pas de quel champ il s'agit; les champs devraient être surlignés en rouge."

## Global Constraints

- Field id == key used in `useFieldErrors` == `aria-describedby` target prefix. Error element id is `` `${id}-error` ``.
- Invalid field: `aria-invalid="true"`, `aria-describedby="<id>-error"`, border `border-red-500` instead of `border-gray-300` (focus ring stays).
- Message element: `<p id="<id>-error" role="alert" className="text-red-600 text-xs mt-1">`.
- All fields are validated in one pass: submitting an empty form shows an error under EVERY empty field, not only the first.
- A field's error clears as soon as the user edits that field.
- All user-visible strings go through `t()` with keys in `fr.json`, `en.json` and `ar.json`. Reuse existing keys (`errors.required`, `errors.invalid_email`, `errors.invalid_phone`, `account.password_rules_not_met`). Do not add new hardcoded French strings.
- Server/network errors keep using the top banner (`error` state). Never show the same message in both places.
- No `required` attributes, `noValidate` stays on every form.
- Mobile first: check 390x844, then desktop; French then Arabic (RTL).
- Never add Co-Authored-By lines to commits.
- Do not write test-account passwords to any file.

## Review Focus

- Empty form submitted: every empty field shows its own error (not just the first). Pinned in Tasks 2 and 3.
- Error disappears when the user types in that field, and the red border goes with it. Pinned in Task 1 (hook) and Task 2.
- A server error after valid input (mocked 500) shows in the top banner only, with no red field. Pinned in Task 2.
- Whitespace-only value counts as empty. Pinned in Task 2.
- Arabic/RTL: error text aligns with the field and the Arabic string is shown. Checked in Task 5 browser pass.

---

### Task 1: Shared pieces (hook, FieldError, inputClass, SelectField invalid state)

**Files:**
- Create: `src/hooks/useFieldErrors.js`
- Create: `src/components/ui/FieldError.jsx`
- Modify: `src/components/ui/SelectField.jsx`
- Test: `src/__tests__/useFieldErrors.test.jsx`, extend the SelectField test if one exists, otherwise add `src/__tests__/FieldError.test.jsx`

**Interfaces:**
- Produces:
  - `useFieldErrors(): { errors: Record<string,string>, validate(entries: Array<[string, string|null|undefined|false]>): boolean, clearError(field: string): void, resetErrors(): void }`. `validate` replaces `errors` with the entries that carry a non-empty message, focuses `document.getElementById(firstInvalidField)` if present, and returns `true` only when no entry has a message.
  - `FieldError({ id: string, message?: string })` default export. Renders nothing when `message` is falsy; otherwise the `<p>` described in Global Constraints with `id={`${id}-error`}`.
  - `inputClass(invalid: boolean): string` named export from `FieldError.jsx`. Returns the existing input classes (`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary`) plus `border-red-500` when invalid, `border-gray-300` otherwise.
  - `SelectField` gains optional props `id` (put on the trigger button), `invalid` (boolean: red border instead of `border-gray-200`, plus `aria-invalid` and `aria-describedby={`${id}-error`}` when invalid).

- [ ] **Step 1: Write failing tests**
  - Hook (render via `renderHook`): `validate([['email', 'Requis'], ['password', null]])` returns `false` and `errors` equals `{ email: 'Requis' }`; `validate([['email', null]])` returns `true` and `errors` equals `{}`; `clearError('email')` removes only that key; `resetErrors()` empties; with two invalid fields rendered as inputs in a test component, the first one in the entries array receives focus.
  - `FieldError`: renders `role="alert"` text with id `x-error` when message given; renders nothing when message is `''`/undefined.
  - `inputClass(true)` contains `border-red-500` and not `border-gray-300`; `inputClass(false)` the reverse.
  - `SelectField` with `invalid` and `id="wilaya"`: button has `aria-invalid="true"`, `aria-describedby="wilaya-error"` and class `border-red-500`; without `invalid` it keeps `border-gray-200`.
- [ ] **Step 2: Run** `npx vitest run src/__tests__/useFieldErrors.test.jsx` — Expected: FAIL (module not found).
- [ ] **Step 3: Implement** the hook, `FieldError`, `inputClass`, and the `SelectField` props exactly as in Interfaces. Use `useState`/`useCallback`; use `document.getElementById` for focus (field key equals element id).
- [ ] **Step 4: Run** the new tests and the existing SelectField-related tests — Expected: PASS.
- [ ] **Step 5: Commit** `feat: add useFieldErrors hook, FieldError and invalid state for SelectField`

---

### Task 2: Login uses per-field errors

**Files:**
- Modify: `src/pages/Login.jsx`
- Modify: `src/__tests__/Login.test.jsx`

**Interfaces:**
- Consumes: `useFieldErrors`, `FieldError`, `inputClass` from Task 1.
- Field ids (unchanged): `email`, `password`, `phone`, `otp`.

- [ ] **Step 1: Update/write failing tests** (keep the existing server-error and success tests; adapt the validation ones)
  - Submitting empty email form: the email input AND the password input each have `aria-invalid="true"`; two `role="alert"` messages with text `errors.required` translation exist, one linked to each input via `aria-describedby`; the top banner has no validation text.
  - Whitespace-only email (`'   '`) counts as empty; invalid format `abc` shows `errors.invalid_email` under email only (password filled).
  - Typing in the email input removes its error and `aria-invalid`, the password error stays.
  - Phone tab: empty phone → error under `phone`; bad format → `errors.invalid_phone` under `phone`. OTP step: empty → error under `otp`.
  - Mocked `signInWithPassword` rejecting with `{ status: 500 }` after valid input: banner shows `errors.server_unavailable`; no input has `aria-invalid="true"`; no `role="alert"` under fields.
- [ ] **Step 2: Run** `npx vitest run src/__tests__/Login.test.jsx` — Expected: FAIL.
- [ ] **Step 3: Implement** in `Login.jsx`: remove the `errorField` state; the three handlers build entries (email: required, then format; password: required; phone: required, then format; otp: required) and call `validate`; inputs use `inputClass(!!errors.x)`, `aria-invalid`, `aria-describedby` (only when invalid), `onChange` also calls `clearError`; render `<FieldError id="x" message={errors.x} />` under each input. The top `error` banner now shows only server/auth errors. Reset field errors when switching tabs.
- [ ] **Step 4: Run** the full file — Expected: PASS.
- [ ] **Step 5: Commit** `feat: login shows red border and message under each invalid field`

---

### Task 3: Register step 1 forms (email, phone, OTP)

**Files:**
- Modify: `src/pages/Register.jsx` (forms `handleEmailRegister`, `handleSendOtp`, `handleVerifyOtp` and their JSX)
- Modify: `src/__tests__/Register.test.jsx`

**Interfaces:**
- Consumes: Task 1 pieces. Field ids: use the existing input ids of these forms (read them in the file; do not rename).
- The role-not-chosen error (`roleError`) is unchanged.

- [ ] **Step 1: Update/write failing tests**
  - Email form, role chosen, nothing typed: email and password inputs both `aria-invalid="true"` with an alert under each.
  - Password filled but failing the rules: the message `account.password_rules_not_met` (reuse the existing key; replace the current hardcoded French sentence) appears under the password field, not in the banner.
  - Invalid email format: `errors.invalid_email` under email.
  - Phone form: empty/invalid phone → under the phone input; OTP empty → under the OTP input.
  - Server errors (`classifyError` results: already used, rate limit, unavailable) still show in the banner only.
  - Editing a field clears its error.
- [ ] **Step 2: Run** `npx vitest run src/__tests__/Register.test.jsx` — Expected: FAIL.
- [ ] **Step 3: Implement** in the same way as Task 2. Own `useFieldErrors` instance in the component; `goToStep2` and role change call `resetErrors`.
- [ ] **Step 4: Run** the file — Expected: PASS.
- [ ] **Step 5: Commit** `feat: register step 1 shows per-field validation errors`

---

### Task 4: Register step 2 forms (prestataire and client)

**Files:**
- Modify: `src/pages/Register.jsx` (`handleStep2PrestaSubmit`, `handleStep2ClientSubmit` and JSX)
- Modify: `src/__tests__/Register.test.jsx`

**Interfaces:**
- Consumes: Task 1 pieces including `SelectField` `id`/`invalid`. Prestataire ids: `s2-display-name`, `s2-wilaya`, `s2-commune`, `s2-primary-category` (add the last two as `id` on the `SelectField`s). Client ids: the existing ones in the client form, plus `id` on the client wilaya `SelectField` (name it `s2-client-wilaya`).

- [ ] **Step 1: Write failing tests**
  - Prestataire step 2 submitted empty: display name, wilaya, commune and primary category each show an alert; wilaya and category triggers have `aria-invalid="true"`.
  - Selecting a wilaya clears its error (SelectField `onChange` path calls `clearError`).
  - Client step 2 empty: first name, last name and wilaya show alerts; an invalid phone shows `errors.invalid_phone` under the phone input.
  - Upsert failure (mocked error) shows `errors.generic` in the banner only.
- [ ] **Step 2: Run** the file — Expected: FAIL.
- [ ] **Step 3: Implement** as in Task 3. Required fields keep their `*` labels.
- [ ] **Step 4: Run** full suite `npm test` — Expected: all files pass (previous count 103 plus new tests).
- [ ] **Step 5: Commit** `feat: register step 2 shows per-field validation errors`

---

### Task 5: Real-browser verification and docs

**Files:**
- Modify: `docs/ROADMAP.md` (mark the validation follow-up done under Plan 1F.1 feedback; add "Plan 1F.2" line)
- Create: `docs/testing/2026-12-20-1f2-browser-verification-report.md`

- [ ] **Step 1:** Start the dev server. With Playwright, mobile 390x844 FIRST, then desktop 1280x800, French then Arabic: on `/login` submit empty (email tab and phone tab) and with only the email filled; on `/register` pick a role then submit empty; walk to step 2 with a throwaway or existing test account only if safe, otherwise cover step 2 by the unit tests and say so in the report. For each case record: red border present, message under the right field, focus on the first invalid field, error clears on typing, RTL alignment in Arabic, no console errors. Take screenshots only into the scratchpad, not the repo.
- [ ] **Step 2:** Write the report (PASS/FAIL/CANNOT-TEST per case, no passwords).
- [ ] **Step 3:** Update `docs/ROADMAP.md`.
- [ ] **Step 4: Commit** `docs: Plan 1F.2 verification report and roadmap`
