# Wasla - pack de consignes pour les images réalistes (page d'accueil)

Statut : brouillon du 2026-12-21. À utiliser avec un générateur d'images de ton choix (Grok, etc.). Les images remplacent les illustrations provisoires de la maquette (cartes "Prestataires populaires" et image d'ambiance "Réparation et entretien").

## Règles communes (à vérifier avant d'utiliser une image)

- Format : 4:3 paysage pour les cartes (génère à 1600 x 1200 px), 4:3 aussi pour l'image d'ambiance (peut être recadrée 16:9 sur ordinateur, donc garde le sujet au centre).
- Export final : WebP, qualité 75-80, moins de 150 Ko par image (je m'en occupe à l'intégration). Nom : `metier-plombier.webp`, etc.
- Aucun visage reconnaissable : personnes de dos, de profil, de trois quarts, ou cadrage sur les mains et l'outil. Pas de portrait : on n'affiche pas de faux prestataires.
- Aucun texte, logo, marque, enseigne ni numéro lisible sur l'image.
- Lieu : appartement propre et lumineux, style courant en Algérie/Maghreb (carrelage au sol, murs clairs, volets ou fenêtre à gauche). Pas d'intérieur de villa luxueuse.
- Lumière naturelle douce, couleurs sobres : bleu méditerranéen (#1C5FA8) et terre cuite (#C8643A) en touches discrètes (vêtements, outils, objets), fond neutre.
- Équipement réaliste et sûr (gants, bon outil pour le métier). Pas de geste dangereux.
- Contrôle qualité : mains à 5 doigts, outils cohérents, pas de déformation, pas de texte parasite, personnes pas "plastique". Régénère si un défaut est visible.
- Droits : vérifie dans les conditions de ton outil que l'usage commercial dans une application est autorisé, et garde une trace (date, outil, consigne).
- Plus tard : remplacer par de vraies photos de chantiers de prestataires (avec leur accord).

## Consigne de style (à coller au début de chaque consigne)

> Photorealistic editorial photograph, natural window light, soft shadows, shallow depth of field, clean modern apartment interior in North Africa, light walls, tiled floor, calm warm palette with small accents of Mediterranean blue and terracotta, professional tradesperson at work, face not visible (seen from behind or side, or hands only), no text, no logos, no watermark, 4:3 landscape, high detail, natural skin and fabric textures.

## Consignes par scène

1. **Plombier** (`metier-plombier`) : Plumber kneeling under a bathroom sink, seen from behind, adjusting a pipe with a wrench, tools in an open toolbox beside him, clean white bathroom tiles.
2. **Électricien** (`metier-electricien`) : Electrician on a small step ladder in a living room, seen from behind and the side, wiring a ceiling light fitting, wearing insulated gloves, a voltage tester in the pocket.
3. **Peintre** (`metier-peintre`) : Painter rolling a fresh light wall, seen from the side with the face hidden by the roller and shoulder, drop cloth on the floor, paint can with a blue lid in the corner.
4. **Climaticien** (`metier-climaticien`) : Technician mounting a split air-conditioning unit high on a bedroom wall, seen from behind on a stepladder, gauges and tools on the floor.
5. **Serrurier** (`metier-serrurier`) : Close-up of hands fitting a new lock cylinder into an apartment door, brass key in the other hand, shallow depth of field, no face.
6. **Maçon** (`metier-macon`) : Mason laying tiles on a floor of a renovated room, seen from above and behind, spacers and trowel visible, neat rows of terracotta-toned tiles.
7. **Informatique et réseaux** (`metier-informatique`) : Technician setting up a home Wi-Fi router and laptop on a desk, hands only and laptop screen turned away, cables neatly tied.
8. **Image d'ambiance "Réparation et entretien"** (`ambiance-reparation`) : Wide shot of a bright clean apartment where two or three tradespeople work at the same time in different areas (a plumber at the kitchen sink, a painter on a wall, an electrician on a ladder), all seen from behind or at a distance, tidy and organised, warm natural light, calm and reassuring mood.

## Intégration prévue

Les emplacements des images ont un rapport fixe 4:3 : remplacer une illustration par une photo ne modifie pas la mise en page. Les images seront chargées en différé (lazy) sauf la première, avec un texte alternatif en français et en arabe décrivant le métier (pas de nom de personne).
