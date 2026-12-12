# Task 8 browser verification (Plan 1F.1) - 2026-12-12
Server http://localhost:5180, Playwright, real Supabase. Mobile 390x844 first, then desktop 1280x800; FR then AR (RTL) in each. Nothing edited/committed; no account created; no valid password change submitted.
Screenshots: C:/Users/admin/AppData/Local/Temp/claude/s/716079536941/scratchpad/  (m-* = mobile, d-* = desktop; e.g. m-fr-login-empty.png, m-ar-login-empty.png, m-fr-register-empty-role.png, m-fr-client-header.png, m-ar-client-header.png, m-fr-client-header-320.png, m-ar-client-header-320.png, m-fr-presta-header.png, m-ar-presta-header.png, m-fr-client-pwform-open.png, m-fr-client-pw-weak.png, m-ar-client-pw-weak.png, m-fr-presta-profil-top.png, m-fr-presta-save-nochange.png, m-fr-presta-profil-bottom.png, m-fr-presta-dashboard-bottom.png, m-fr-presta-conversation.png, m-client-conversation.png, d-fr-login-empty.png, d-ar-login-empty.png, d-fr-presta-profil.png, d-ar-presta-profil.png, d-fr-client-moncompte.png, d-client-conversation.png, d-presta-conversation.png)

| Check | Mobile FR | Mobile AR | Desktop FR | Desktop AR |
|---|---|---|---|---|
| A1 empty login -> visible error | PASS "Ce champ est requis" | PASS "هذا الحقل مطلوب" | PASS | PASS |
| A2 "abc" -> "Email invalide", no /auth/v1/token | PASS (0 token reqs) | PASS (0 reqs) | PASS (0) | PASS (0) |
| A3 spaces-only email -> required | PASS | PASS | PASS | PASS |
| A4 valid email, empty pw -> required, no request | PASS | PASS | PASS | PASS |
| A5 wrong pw -> "Échec de la connexion. Vérifiez vos informations." | PASS (1 token req) | PASS | PASS | PASS |
| A6 phone tab empty -> error | PASS "Ce champ est requis" | not run | PASS | not run (CANNOT-TEST, not exercised) |
| B register empty/"abc" email (role selected first) | PASS "Ce champ est requis" / "Email invalide"; 0 /auth/v1/signup reqs | PASS | PASS | PASS |

Note B: without choosing a role, the form shows only the role error ("Vous êtes... — sélectionnez une option"); in AR that message is still French, and the password-rule list (8 caractères minimum, Une majuscule...) is French in AR on /register.

## C mobile header sign-out
- C1 PASS. Icon button (aria-label Déconnexion / خروج) in top header, 44x44 (>=44), no overlap with logo or switcher. 390px FR: logo 16-70, icon 219-263, FR/AR/EN 271-359. 390px AR/RTL: logo 313-359, icon 111-155, switcher 16-103. Same for client and prestataire. 320x640 FR and AR: icon still 44x44, no overlaps, scrollWidth (305) < viewport (320), no horizontal scroll.
- C2 PASS with a nuance. Client on "/" clicked icon -> stays on "/" signed out ("Connexion" shown, auth storage cleared). Prestataire clicked it from /mon-profil-presta (protected) -> ended on /login, not "/". Header sign-out itself works; the destination depends on the current page (protected-route redirect). Flag if home is strictly required.
- C3 PASS (desktop). Mobile icon hidden (offsetParent null, width 0); navbar "Déconnexion" (107x20) visible, click -> "/" with Connexion/S'inscrire shown.

## D password form (client + prestataire, Mon Compte tab)
- D1 PASS all combos (mobile/desktop, FR/AR, client/presta): 0 visible password fields initially; button "Changer le mot de passe" / "تغيير كلمة المرور" visible.
- D2 PASS: click reveals 3 fields + submit + Annuler; Annuler hides them (0); re-open shows 3 empty values.
- D3 PASS: weak "abc" -> rules list (○ x4) then "Le mot de passe ne respecte pas les règles ci-dessus" below it (AR: "كلمة المرور لا تستوفي الشروط أعلاه"). Verified text for: mobile client FR+AR, mobile presta FR, desktop client FR+AR, desktop presta FR+AR. Mobile presta AR weak: text not captured (script slicing bug), only screenshot m-ar-presta-pw-weak.png; wrong-current text verified there. Treat as covered by the identical component elsewhere.
- Wrong current pw -> "Mot de passe actuel incorrect" (AR "كلمة المرور الحالية غير صحيحة") PASS everywhere tested. Minor: after switching language while a message is shown, the old FR message stays untranslated until re-submit.
- D4 PASS: Mon Compte sign-out exists (Déconnexion / خروج). Clicked on client mobile AR and client desktop AR -> signed out, landed on /login.
- Note: Mon Compte tab and language are not remembered across reload (language resets to FR).

## E prestataire locked fields (juknafak, Configurer mon profil)
- E1 PASS: Wilaya "Alger" and Commune "Hydra" are lock-icon read-only paragraphs (not inputs) with hint "Pour modifier votre zone ou votre expérience, contactez le support Wasla." (AR hint also present). Only editable controls: display name, years-exp, bio. Years of experience is empty for this account, so it renders as an editable input (the "if set" locked case could not be observed: CANNOT-TEST for set value).
- E2 PASS (mobile + desktop): Enregistrer unchanged -> "Changements sauvegardés ✓", POST prestataire_profiles 200, no error.
- E3 PASS (mobile + desktop): bio " test" saved (reload showed "test"), then restored to empty and saved; reload shows empty. Success message each time, POST 200.

## F mobile bottom area (prestataire, 390x844)
- /mon-profil-presta: BottomNav height 55px (top 789); wrapper padding-bottom 64px (main pb 32). At max scroll (scrollY 153) Enregistrer bottom 748, nav top 789 -> 41px clear. PASS.
- /dashboard: content fits without scroll; last interactive bottom 334; wrapper pb 64 vs nav 55. PASS.
- Conversation (/messages/fafde3c1-...): input bar bottom 780, input 730-768, send button bottom 767, nav top 789 -> 9px clear; page scrolls 12px and was at the bottom. PASS (client at mobile: input bottom 768 vs nav top 789).

## G messaging both directions (two contexts)
- Desktop PASS: client sent "pass8 c->p 1797073084872", prestataire saw it without reload in 368 ms; prestataire replied "pass8 p->c 1797073084872", client saw it in 831 ms; no error text; no 4xx/5xx; no console errors in those contexts.
- Mobile PASS: same exchange ("pass8 mob c->p/p->c ...") both seen; no 4xx/5xx; no console errors. Extra contexts closed. (Note: 4 test messages now exist in that conversation.)

## H console errors (whole session log, 18 errors)
- 13x "400 auth/v1/token?grant_type=password": deliberate wrong-password logins (A5 and D wrong-current-password re-auth). Expected.
- 5x network errors on token refresh (AuthRetryableFetchError / Failed to fetch / ERR_NETWORK_IO_SUSPENDED / ERR_NETWORK_CHANGED), from an earlier session at localhost:5173 (before this pass; machine sleep/network change). Not reproduced on 5180.
- No app/React errors observed.

## Other observations
- Mobile page scrollWidth is 15px under innerWidth at every width (scrollbar), i.e. no horizontal overflow.
- Untranslated French strings in AR on /register (role error, password rules).
