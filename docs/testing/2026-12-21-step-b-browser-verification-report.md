# Rapport de vérification navigateur — Étape B (profil, messages, tableau de bord)

Date : 2026-12-21. Branche `feat/step-b-profile-messages` (HEAD 94ffd67), serveur de dev local, Playwright (Chromium).
Tests automatiques : `npx vitest run` = 52 fichiers, 445 tests passés. `npm run build` = OK (seul l'avertissement habituel de taille de chunk).
Parcours : mobile 390x844 d'abord (320 pour onglets et débordement), puis bureau 1280x800 ; FR, puis AR (RTL), contrôle EN ponctuel. Comptes de test : prestataire et client (données fictives). Aucun message envoyé, aucune donnée modifiée, aucune migration appliquée, aucun outil Supabase appelé.

## Résultats par point

| # | Point | Résultat |
|---|-------|----------|
| 1 | Page profil prestataire (invité, client, prestataire) | PASS (réserve : portfolio vide non testable) |
| 2 | Messages client et prestataire | PASS |
| 3 | Conversation | PASS |
| 4 | Barre de navigation basse, deux rôles | PASS (badge non vérifié) |
| 5 | Rechargement forcé sans clignotement de menu | PASS |
| 6 | /dashboard et onglet Tableau de bord | PASS |
| 7 | Console : pas d'erreur hors 404 connu, pas de 406 | FAIL (un 406 trouvé) |
| 8 | Pas de défilement horizontal 320/390/1280 | PASS |
| 9 | Dates localisées en AR | PASS |
| 10 | Client sur /mon-profil-presta redirigé | PASS (avec le 406 du point 7) |

## Détails et preuves

1. Profil : en-tête (scène de remplacement), avatar, nom, « Alger · Hydra », puces de métiers (Carreleur, Étancheur), « Réalisations », « Avis : Aucun avis pour le moment. ». Invité et client : barre « Contacter » en position fixe au-dessus de la navigation sur mobile (390 et 320), carte collante (sticky) à droite sur bureau ; aucune barre fixe en AR hormis la nav + Contacter. Prestataire sur son propre profil : aucun bouton Contacter (mobile et bureau). Pastille « Vérifié » absente (en AR la recherche du mot ne trouve rien ; en FR le mot apparaît seulement dans « non vérifiées par Wasla »). Réserve : le prestataire de test a une photo de portfolio, l'état « portfolio vide » n'a donc pas été vu ; l'état « Aucun avis » l'a été. Captures 01, 02, 03, 04, 14.
2. Messages : client : deux lignes (Presta1, Yacine Mammeri) avec aperçu et heure ; prestataire : ligne « Client » (libellé générique attendu, migration 018 non appliquée), titre « Mes messages ». Captures 05, 10. Le 404 sur `rpc/conversation_client_names` apparaît (attendu).
3. Conversation : `scrollHeight - clientHeight` du document = 0 à 390, 320 et 1280, côté client et prestataire (pas de double barre de défilement). Séparateurs de jour (« 2 août », « 26 oct. », « 5 déc. », « 12 déc. », « 20 déc. »), heures par message, zone de saisie « Écrire un message... », bouton d'envoi, flèche retour. Côté client, l'en-tête contient un lien vers `/prestataire/<id>` ; côté prestataire, aucun lien (attendu). Captures 06, 08, 11.
4. Navigation basse : 4 éléments (Accueil, Rechercher, Messages, Mon profil) pour client et prestataire ; Messages actif (pastille bleue, texte gras) sur `/messages` et `/messages/<id>` ; Mon profil actif sur le tableau de bord. Badge de non-lus : aucun non-lu dans les données de test, position et couleur non vérifiées ici (couvert par les tests unitaires, Task 9).
5. Rechargement forcé de `/mon-profil-presta` et `/messages` en prestataire, nav échantillonnée toutes les 16 ms pendant 4 s : états vus = squelette neutre (« Accueil / Rechercher » en bas, « Rechercher » en haut) puis nav finale à 4 éléments. Jamais « Connexion », « S'inscrire » ni un élément d'un autre rôle.
6. `/dashboard` : invité -> `/login` ; client -> `/` ; prestataire -> `/mon-profil-presta?tab=dashboard`. Onglet : 0 vues du profil, 0 messages non lus, 60 % de profil complété avec barre, liste des manques et bouton « Compléter mon profil », « Dernières demandes » avec « Voir tout », ligne « Client » avec aperçu. À 320 px, la liste d'onglets défile horizontalement (largeur 637 pour 273 visibles, overflow auto) : aucun onglet coupé définitivement, aucun débordement de page. Captures 09, 12, 13, 15.
7. Console/réseau : 404 `rpc/conversation_client_names` sur Messages, Conversation et tableau de bord (attendu). Aucun 406 sur Messages, Conversation, profil public, tableau de bord. FAIL : voir défaut D1.
8. Débordement horizontal = 0 à 320, 390 et 1280 sur toutes les pages visitées.
9. AR : mois en arabe (« 2 أغسطس », « 26 أكتوبر », « 5 ديسمبر », « 12 ديسمبر ») ; aucun nom de mois latin trouvé dans la conversation. `dir="rtl"` actif.
10. Client sur `/mon-profil-presta` -> `/mon-profil-client`.

EN : profil, Messages (« My messages », « Client », nav Home/Search/Messages/My Profile) corrects.

## Défauts trouvés

- D1 (faible/moyenne) : un client qui ouvre `/mon-profil-presta` provoque deux requêtes `GET prestataire_profiles?select=*&id=eq.<id client>` en 406, avant la redirection. Étapes : connecté en client, aller sur `/mon-profil-presta` (mobile ou bureau), voir la console. Cause probable : `src/pages/MonProfil.jsx:89`, `.single()` exécuté au montage avant la redirection. Correctif suggéré : `maybeSingle()` ou garde avant le fetch. La redirection fonctionne.
- Observation (non bloquante) : la mention « Photos fournies par le prestataire, non vérifiées par Wasla. » s'affiche même sans photo ; à vérifier avec un prestataire sans portfolio.

## Limites

- Scènes de remplacement à la place de vraies photos (en-tête, icônes de métiers).
- Arabe non relu par un locuteur natif.
- Migration 018 non appliquée : le prestataire voit « Client » au lieu du prénom (et un 404 attendu en console). Migration 017 enregistrée, non appliquée.
- Données de test : pas de non-lus (badge non vérifié visuellement), pas de portfolio vide, pas de conversation vide, pas d'avis ; aucun message envoyé.
- Chromium uniquement ; Firefox mobile (barre d'outils dynamique) non testé, voir ROADMAP.
- Les décalages 133/69 px de la conversation restent codés en dur.
