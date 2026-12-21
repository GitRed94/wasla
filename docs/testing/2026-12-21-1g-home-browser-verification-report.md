# Plan 1G pilote page d'accueil - rapport de vérification navigateur

Date : 2026-12-21. Branche `feat/1g-home-pilot` (HEAD ebb1bb6). Serveur de dev local, Playwright (Chromium), **invité uniquement**. Captures : `docs/testing/screenshots-1g-home/`.

## Tests et build
- `npx vitest run` : 34 fichiers, **308 tests passés**.
- `npm run build` : OK (seul avertissement habituel : chunk > 500 kB).

## Limites
- Aucune vérification connecté (pas de mot de passe de test) : NOT VERIFIED, à tester sur téléphone : en-tête client/prestataire, pastille active de la barre du bas avec badge non lu, position du bouton de déconnexion, `/mon-profil-client`.
- Images : ce sont des placeholders 3D, pas de vraies photos ; 8 catégories ont encore des icônes plates.
- Textes arabes non relus par un locuteur natif.
- Données = profils de test (12), 0 vérifié, donc le badge « Vérifié » n'a pas été vu.
- Chromium seulement (pas Firefox/Safari mobile).

## Résultats par point
| # | Point | Résultat |
|---|---|---|
| 1 | En-tête teinté, logo (W arrondi, point plein, anneau), menu langue Français / العربية / English | PASS (`home-mobile-fr-langmenu.png`) |
| 1 | Choix AR : `dir=rtl`, `lang=ar`, mise en page miroir, logo non miroir ; retour FR : `dir=ltr`, `lang=fr` | PASS (`home-mobile-ar-top.png`, `home-desktop-ar-full.png`) |
| 1 | Échap ferme le menu, focus revient sur le bouton « Langue » | PASS |
| 1 | « Connexion » invité mobile ; « Connexion » + « S'inscrire » desktop | PASS (`home-1280-fr-full.png`) |
| 2 | Titre « De quoi avez-vous besoin ? », champ, bouton rond, pilule wilaya | PASS |
| 2 | « plomb » + Entrée -> `/search?category=plombier` avec résultats (2 cartes) ; wilaya ajoute `wilaya=` ; envoi vide -> `/search` | PASS (`search-mobile-fr.png`) |
| 3 | 7 tuiles + « Autres » (mosaïque de 4, « 12 autres métiers ») ; hauteur 176 px mobile, 196 px dès 768 px | PASS (`home-mobile-fr-full.png`) |
| 3 | Images nettes : fichiers 384 px pour tuiles 108 px (DPR 2 testé), mosaïque 192 px pour 50 px | PASS (`home-mobile-fr-dpr2-tiles.png`) |
| 3 | Clic tuile -> `/search?category=climaticien` | PASS |
| 3 | Dialogue : « Toutes les catégories (19) », 19 lignes, 8 groupes ; feuille du bas sur mobile (390x743), carte centrée 672x704 en desktop ; Tab et Maj+Tab restent dans le dialogue ; Échap ferme et le focus revient sur « Autres » ; `body` en `overflow:hidden` pendant l'ouverture, rétabli ensuite ; choix d'une ligne -> `/search?category=frigoriste` et fermeture | PASS (`home-mobile-fr-dialog.png`, `home-desktop-fr-dialog.png`) |
| 3 | « Autres » à 360 px FR/AR et 320 px AR : pas de chevauchement texte/images | PASS (`home-360-fr-tiles.png`, `home-320-ar-top.png`) |
| 3 | « Autres » à 320 px FR : le libellé passe sur 2 lignes et frôle la mosaïque (détection de chevauchement positive) | FAIL léger, voir D4 (`home-320-fr-tiles.png`) |
| 4 | Populaires : 3 sur mobile et 768 px (3 colonnes, pas d'orphelin), 6 dès 1024 px ; métier + wilaya, pas de nom ; clic -> `/prestataire/<id>` ; « Voir tout » -> `/search`, à la fin, chevron inversé en RTL | PASS (`home-768-fr-full.png`, `home-1280-fr-full.png`) |
| 5 | Panneau d'ambiance : en bas sur mobile, à côté du hero dès 1024 px | PASS |
| 6 | Barre du bas invité : pastille pleine primaire, icône blanche, sur `/` et `/search` (et `/login`) | PASS (`home-mobile-fr-tabbar.png`) |
| 7 | Pas de scroll horizontal à 320/360/390/768/1024/1280 ; console sans erreur ni avertissement ; 11 requêtes `/icons3d/*.webp` toutes 200 | PASS |
| 8 | Contraste de `/search`, `/login`, `/register`, `/prestataire/<id>` en mobile | PASS avec réserves, voir D6/D7 (`search-mobile-fr.png`, `login-mobile-fr.png`, `register-mobile-fr.png`, `prestataire-mobile-fr.png`) |

## Défauts et remarques
| # | Gravité | Description | Capture |
|---|---|---|---|
| D1 | should-fix | Au premier chargement `<html lang="en">` et pas de `dir` (FR affiché). `lang`/`dir` ne sont posés qu'après un choix de langue. | home-mobile-fr-top.png |
| D2 | should-fix (à confirmer) | Le choix AR ne semble pas survivre à un rechargement/navigation complète (retour en FR). À confirmer si la persistance est voulue. | home-mobile-ar-top.png |
| D3 | should-fix | Desktop : l'en-tête est pleine largeur (logo à 16 px, « S'inscrire » collé au bord) alors que le contenu est dans un conteneur centré ; désaligné. | home-1280-fr-full.png |
| D4 | should-fix | 320 px : « 12 autres métiers » sur 2 lignes, collé à la mosaïque ; « Informatique & Réseaux » sur 3 lignes touche le bord de la tuile ; en AR le bouton « تسجيل الدخول » passe sur 2 lignes dans l'en-tête. | home-320-fr-tiles.png, home-320-ar-top.png |
| D5 | taste | Section populaires : bord gauche à ~4-5 px des tuiles (80 vs 84 px desktop, 15 vs 20 px mobile). Les cartes mobiles sont très hautes (3 cartes empilées) et l'icône est petite dans un grand panneau vide (placeholder). Titre « Prestataires populaires » et « Voir tout » (AR : « عرض الكل ») passent sur 2 lignes en mobile. | home-mobile-fr-full.png, home-mobile-ar-full.png |
| D6 | should-fix | Textes secondaires/placeholder gris clair (« Toutes les wilayas » sur `/search`, « Aucune photo de portfolio », aides du mot de passe) : faible contraste. Le `text-secondary` accent #C8643A (~3,9:1 sur blanc) reste utilisé par les messages de succès MonProfil/PasswordChangeForm (non vérifiés ici). | search-mobile-fr.png, prestataire-mobile-fr.png, register-mobile-fr.png |
| D7 | taste | `/login` : « Connexion » en double (en-tête + barre du bas) ; `Badge.jsx` et `Register.jsx` contiennent encore des couleurs en dur ; l'avatar du profil est l'emoji 👤 (hors périmètre pilote). | login-mobile-fr.png |
| D8 | taste | Noms de wilaya (Alger, Oran, Constantine) restent en latin en arabe ; cartes de résultats de `/search` montrent le nom complet du prestataire (comportement existant). | home-mobile-ar-full.png |

Aucun défaut bloquant.

## Notes
- Les captures plein-page montrent la barre du bas au milieu de la page : artefact de la capture, pas un bug.
- Aucun identifiant n'a été utilisé ni enregistré.
