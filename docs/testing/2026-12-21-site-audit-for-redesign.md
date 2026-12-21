# Audit du site Wasla en vue de la refonte complète (2026-12-21)

Base : `main` (HEAD 4ec662d), serveur Vite local, vraie navigation Playwright, comptes de test (client et prestataire), FR (+ 2 captures AR). Aucune modification de code. Captures dans `docs/testing/screenshots-1g-audit/` (préfixes `client-`, `presta-`, `guest-`, puis `mobile`/`desktop`).

## A. Résultats connecté (pilote 1G)

| Contrôle | Résultat | Captures |
|---|---|---|
| Header client mobile : logo, déconnexion (icône) puis menu langue, pas de menu texte | PASS | `client-mobile-home` |
| Header invité après déconnexion : logo, langue, bouton « Connexion » ; retour à `/` | PASS | `guest-mobile-after-logout` |
| Barre d'onglets client : Accueil, Rechercher, Messages, Mon profil ; pilule active correcte sur Accueil, Messages, Rechercher, Mon profil | PASS | `client-mobile-messages`, `client-mobile-profile` |
| Pastille non lus client sur l'onglet Messages (badge « 1 » rouge, coin haut-droit de la pilule w-14, lisible, légèrement en débord) | PASS | `client-mobile-unread-badge`, `client-mobile-messages-unread-active` |
| Barre d'onglets prestataire : Accueil, Rechercher, Tableau de bord (porte le badge non lus), Mon profil ; pilule active + badge OK | PASS | `presta-mobile-home`, `presta-mobile-dashboard` |
| Non lus effacés à l'ouverture de la conversation (client et prestataire) | PASS | `client-desktop-messages`, `presta-desktop-dashboard` |
| Déconnexion prestataire : retour à `/login` (le client revient à `/`) ; comportement différent mais fonctionnel | PASS (note) | – |
| `/mon-profil-client` : contraste, onglets soulignés, champs, bouton principal corrects | PASS | `client-mobile-profile`, `client-desktop-profile` |
| `/mon-profil` redirige vers `/mon-profil-presta` ; couleurs et champs verrouillés lisibles | PASS | `presta-mobile-profile`, `presta-desktop-profile` |
| Dashboard, liste Messages, Conversation (mobile + desktop) | PASS fonctionnel | voir section B |
| Menu langue FR/AR/EN, AR en RTL (header, onglets, dashboard) | PASS | `presta-mobile-language-menu`, `presta-mobile-ar-dashboard`, `guest-mobile-ar-search` |
| Console : erreurs | FAIL (mineur) | voir ci-dessous |

Anomalies relevées pendant la vérification (hors refonte pure) :

1. Console : 2 erreurs HTTP 406 sur `prestataire_profiles?select=views&id=eq.<id>` quand on ouvre `/dashboard` avec le compte client (la requête fait `.single()` sur un profil prestataire inexistant). Aucune autre erreur console.
2. `/dashboard` est accessible à un client en saisissant l'URL (affiche « Tableau de bord, Demandes reçues, 0 vue(s) ») : pas de garde par rôle.
3. `/messages` pour un prestataire affiche « Aucune conversation » alors qu'une conversation existe (elle n'est visible que via le Tableau de bord) ; de plus, la barre d'onglets n'a pas d'onglet Messages pour le prestataire.
4. Pendant le chargement du profil, la navigation affiche brièvement le jeu d'onglets client (Messages) pour un prestataire (mobile et desktop) : « flash » du mauvais menu.
5. Sur `/messages/:id` aucun onglet n'est actif (la pilule disparaît), et la page affiche une double barre de défilement (page + fil de messages), le header est décalé de ~11 px.
6. En AR, la date reste en français (« 21 déc. »), ce qui donne un mélange RTL/LTR dans la ligne.
7. Chargements lents des écrans Supabase (plusieurs secondes sur `Chargement...`/squelettes au premier accès direct) ; états de chargement en simple texte.

Données de test créées : 2 messages « [TEST] audit unread » (client vers Yacine Mammeri) et « [TEST] audit reply » (prestataire vers Client), non lus effacés.

## B. Audit page par page

Routes dans `src/App.jsx` : `/`, `/login`, `/register`, `/search`, `/prestataire/:id`, et (protégées) `/mon-profil` (redirige), `/mon-profil-presta`, `/mon-profil-client`, `/dashboard`, `/messages`, `/messages/:id`. Pas d'autre route (pas de 404, pas de page d'aide/CGU).

Style cible (accueil) : recherche pilule arrondie, header teinté, icônes de métiers 3D, titres Plus Jakarta, cartes très arrondies avec ombre douce.

| Page | Captures | Observations (daté / incohérent) | Ce que ferait la refonte |
|---|---|---|---|
| `/search` | `guest-mobile-search`, `client-desktop-search`, `guest-mobile-ar-search` | 1) Deux selects pleine largeur empilés (catégorie, wilaya) : 2 taps + liste de 58 wilayas, aucun lien visuel avec l'accueil. 2) Pas de champ texte alors que l'accueil en a un (la recherche texte n'est pas reprise). 3) Cartes prestataire : même avatar violet par défaut partout, badge « Non vérifié » en gris sur chaque carte (bruit), noms tronqués (« Rachid ... »), hauteurs inégales. 4) Pas de compteur de résultats, pas de tri, pas de filtre actif visible. 5) Bouton « Retour » texte seul. 6) Apparition des cartes lente (fondu) et squelettes gris. | Pilule de recherche collante, chips métiers avec icônes 3D, wilaya en bottom sheet, cartes avec photo/illustration du métier, note, badge « vérifié » seulement si vrai (voir section C). |
| `/prestataire/:id` | `client-mobile-prestataire-profile`, `client-desktop-prestataire-profile` | 1) Page très vide : texte brut, « Aucune photo de portfolio » et « Aucun avis » en gris sans illustration ni action. 2) Avatar générique, pas de couverture. 3) Chip de métier + expérience en ligne simple, pas de hiérarchie. 4) Desktop : colonne étroite centrée à 640 px, mais barre « Contacter » étirée sur toute la largeur de la fenêtre, collée en bas. 5) Pas de bloc de confiance (vérifié, avis, délai de réponse), pas de partage. | En-tête avec couverture teintée + avatar, chips métiers 3D, galerie en grille/carrousel, carte « Contacter » sticky à droite en desktop, états vides illustrés. |
| `/login` | `guest-mobile-login`, `guest-desktop-login` | 1) Carte blanche simple sur fond gris, aucun lien visuel avec l'accueil. 2) Bascule Email/Téléphone en segmented control bleu plein, couleurs codées en dur (`bg-primary`, `text-gray-600`). 3) Pas d'accroche, pas d'illustration, pas de mot de passe oublié mis en avant. 4) Titre « Connexion » en Inter alors que l'accueil utilise la police d'affichage. | Écran plein cadre avec illustration d'ambiance, champs arrondis grands, onglets en pilule, bouton principal pilule. |
| `/register` | `guest-mobile-register`, `guest-desktop-register` | 1) Choix du rôle en deux radios natives très ternes alors que c'est la décision principale. 2) Formulaire long ; la carte dépasse en bas et se retrouve sous la barre d'onglets mobile. 3) Liste de règles du mot de passe en puces grises peu visibles, pas de jauge. 4) `border-primary bg-blue-50` et `gray-*` codés en dur. 5) Aucun indicateur d'étape pour le parcours prestataire (métiers, wilaya, commune dans le même fichier de 646 lignes). | Parcours en étapes (rôle en grandes cartes illustrées, puis identifiants, puis métiers avec icônes 3D), barre de progression, règles de mot de passe en checklist vivante. |
| Dashboard client (`/dashboard` en URL) | `client-mobile-dashboard`, `client-desktop-dashboard` | 1) Route sans onglet pour le client et affichant un tableau de bord prestataire (incohérent). 2) Carte « Vues du profil » bleu pâle sans sens pour un client. 3) Texte d'état vide nu « Aucune demande reçue » ; grand vide blanc. 4) Chargement = mot « Chargement... ». | Soit supprimer pour le client, soit « Mes demandes / favoris / récents » ; état vide illustré avec CTA « Trouver un prestataire ». |
| Dashboard prestataire | `presta-mobile-dashboard`, `presta-desktop-dashboard` | 1) Une seule carte de stats (vues) et une liste plate de conversations : pas de KPI (messages, taux de réponse, complétude du profil). 2) Titre + sous-titre « Demandes reçues » alors que le contenu est une liste de conversations. 3) Desktop : contenu à 640 px, grand vide à droite. 4) Le badge non lu est seulement sur l'onglet (OK) et un point sur la ligne. 5) Pas de raccourci « compléter mon profil / ajouter des photos ». | Tableau de bord en cartes KPI colorées, liste « demandes » avec statut, bloc « Complétez votre profil » avec progression, grille 2 colonnes en desktop. |
| `/messages` (client) | `client-mobile-messages`, `client-desktop-messages`, `presta-mobile-messages` | 1) Liste de cartes blanches avec avatar générique : peu de différenciation entre conversations. 2) Heure en date courte (`21 déc.`), non localisée en AR. 3) Pour le prestataire la page est vide (« Aucune conversation ») alors qu'il en a : route à unifier. 4) Pas de recherche, pas de regroupement non lues/lues. 5) Pas d'onglet Messages pour le prestataire. | Liste type messagerie (avatar réel, nom, aperçu, heure relative, non-lus en gras + pastille), état vide illustré, même écran pour les deux rôles. |
| `/messages/:id` | `client-mobile-conversation`, `presta-mobile-conversation`, `client-desktop-conversation` | 1) Double scrollbar (page + fil), header décalé de ~11 px. 2) Bulles bleues/blanches OK mais sans heure ni groupement par jour, ni accusé de lecture. 3) Desktop : colonne de ~670 px collée à gauche d'un grand vide ; la zone de saisie touche la barre. 4) Aucun onglet actif sur mobile. 5) Bouton « Envoyer » grisé peu contrasté quand désactivé. | Hauteur dynamique en `dvh` sans scroll de page, séparateurs de jour, heure, saisie arrondie avec bouton rond (icône), en-tête avec lien vers le profil. |
| `/mon-profil-presta` | `presta-mobile-profile`, `presta-desktop-profile` | 1) Onglets soulignés (« Configurer », « Mon compte », « Photos ») : sur mobile le 3e est coupé (scroll horizontal caché). 2) Champs verrouillés gris avec cadenas : clair mais austère. 3) Page très longue (formulaire unique, 485 lignes). 4) Boutons « Enregistrer » en pleine largeur sous la barre (chevauchement à l'écran). 5) Pas d'aperçu public du profil. | Onglets en pilules défilables, sections en cartes, aperçu « voir mon profil public », photos en grille glisser-déposer. |
| `/mon-profil-client` | `client-mobile-profile`, `client-desktop-profile` | 1) Formulaire de 4 champs seul sur une page large ; colonne de 350 px en desktop. 2) Onglets soulignés (style différent des pilules de la barre du bas). 3) Select wilaya natif/générique. 4) Pas d'avatar, pas d'identité visuelle. | Avatar + nom en haut, cartes de réglages (compte, langue, mot de passe), bottom sheet pour la wilaya. |
| Header/navigation (transverse) | `client-desktop-conversation`, `presta-desktop-dashboard` | 1) Desktop : liens texte sans état actif, ordre « Rechercher, Mon profil, Messages » inverse du mobile. 2) Déconnexion en texte gris peu contrasté, juste à côté des liens. 3) Largeur du header (≈1130) différente de celle des pages (640 ou 990) : logo et contenu non alignés. 4) Mobile : le header affiche la déconnexion à gauche de la langue pour connecté mais « Connexion » à droite pour invité (positions différentes). 5) Flash du mauvais jeu d'onglets pour un prestataire au chargement. | Header desktop avec liens en pilule + état actif, menu avatar (profil, déconnexion), même ordre qu'en mobile, conteneur de largeur unique. |
| États transverses | – | 1) « Chargement... » en texte gris partout (hors /search qui a des squelettes). 2) États vides en simple phrase. 3) Couleurs codées en dur (`bg-red-600`, `gray-*`, `blue-50`) dans UnreadBadge, Login, Register, MonProfil au lieu des tokens. 4) Aucune page 404 ni erreur globale. 5) Dates en français quelle que soit la langue. | Squelettes systématiques, composants « EmptyState » illustrés, passage aux tokens, page 404, formatage via `Intl.DateTimeFormat(lang)`. |

## C. `/search` : trois alternatives aux deux menus déroulants

Public : mobile d'abord (réseaux souvent faibles en Algérie, une main, 3 langues dont AR en RTL), beaucoup de villes mais la grande majorité des offres concentrée sur Alger, Oran, Constantine.

**Option 1 : chips métiers 3D + wilaya en bottom sheet + pilule collante (recommandée)**
- Haut de page : pilule de recherche collante (texte libre), sous elle un rail horizontal de chips avec icône 3D (Plombier, Électricien, ...), puis un bouton pilule « Toutes les wilayas » qui ouvre une bottom sheet (liste avec recherche, Alger/Oran/Constantine en tête, « autour de moi »).
- Pour : 1 tap pour un métier, cohérent avec l'accueil (mêmes icônes), le filtre actif est visible, la bottom sheet est naturelle au pouce, fonctionne en RTL (le rail se retourne). Réutilise `CategoryIcon`/`CategoryTiles`.
- Contre : le rail ne montre pas les 20 métiers d'un coup (prévoir « Tous les métiers » = feuille déjà existante `AllCategoriesDialog`) ; un peu de développement (sheet + focus-trap).

**Option 2 : recherche par étapes type « assistant » (métier puis ville) avec résultats immédiats**
- Un écran plein cadre « Que cherchez-vous ? » (grande grille 3D) puis « Où ? » (villes populaires en gros boutons + recherche), puis la liste. Un bandeau de résumé « Plombier, Alger » modifiable reste en haut des résultats.
- Pour : très guidé, convient aux utilisateurs peu à l'aise, très proche d'Airbnb/Uber ; fort pour la conversion des nouveaux.
- Contre : plus d'écrans avant les résultats, lent pour un utilisateur récurrent ; doublon avec l'accueil qui fait déjà cela.

**Option 3 : liste + carte (split) avec filtres en chips**
- Carte des wilayas/communes avec épingles par prestataire, liste en feuille glissante sous la carte, chips métiers au-dessus.
- Pour : effet « Airbnb », idéal pour la proximité et l'urgence (« électricien près de moi »).
- Contre : coût élevé (fournisseur de carte, géocodage des communes, données actuellement par wilaya/commune texte), lourd en données mobiles et lent sur 3G, peu d'offres par ville aujourd'hui, donc carte vide. À garder pour plus tard.

Recommandation : Option 1 maintenant (rapide, cohérente), avec le rail pensé pour évoluer vers Option 3 quand il y aura assez de prestataires. Ajouter dès l'étape 1 : compteur de résultats, chip « effacer le filtre », tri (récents, vérifiés), lecture du paramètre texte envoyé par l'accueil.

## D. Ordre de travail proposé

1. Fondations (petit, gros effet) : tokens couleur (remplacer les valeurs `gray-*`, `red-600`, `blue-50` codées en dur), conteneur de largeur unique pour le header et les pages, composants communs `EmptyState`, `Skeleton` de page, `PageHeader`, format de date localisé.
2. Corrections de cohérence trouvées en A : garde de rôle sur `/dashboard`, route Messages pour le prestataire (onglet ou fusion avec le tableau de bord), flash du mauvais menu, 406 en console, pilule active sur `/messages/:id`, double scrollbar de la conversation.
3. `/search` (priorité demandée) : Option 1 + cartes prestataire refaites (`PrestaCard`), réutilisées ensuite sur l'accueil.
4. `/prestataire/:id` : page de conversion (couverture, galerie, avis, CTA sticky).
5. Messagerie : liste + conversation (hauteur `dvh`, heures, séparateurs, état vide), puis tableau de bord prestataire (KPI, complétude du profil).
6. Auth : `/login` puis `/register` en étapes (rôle en grandes cartes, métiers avec icônes 3D) ; refactor de `Register.jsx` (646 lignes) en sous-composants.
7. Profils : `/mon-profil-client` (avatar, cartes de réglages) puis `/mon-profil-presta` (onglets défilables, aperçu public).
8. Header desktop : liens avec état actif, menu avatar ; page 404 ; passe finale AR/EN + captures de non-régression mobile et desktop.
