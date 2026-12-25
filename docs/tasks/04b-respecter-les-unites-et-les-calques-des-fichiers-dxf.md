# 04B — Respecter les unités et les calques des fichiers DXF

**Statut** · review

**Priorité** · P1

**Prérequis** · [04A](04a-importer-les-svg-a-leurs-dimensions-reelles.md)

**Domaines** · import, cnc, laser

## Résultat attendu

Importer à la bonne échelle une pièce dessinée en CAO et choisir les entités utiles à l’usinage.

## Travail demandé

- Lire les unités de dessin, proposer une unité en leur absence et prévisualiser les dimensions et une cote témoin.
- Restituer blocs insérés, transformations, lignes, arcs, cercles, polylignes avec courbure et splines selon une tolérance en millimètres.
- Permettre la sélection par calque et couleur. Lister les entités non traduites, les cotes, les annotations et les éléments hors du plan de travail.

## Critères d’acceptation

- [x] Un cercle de 1 pouce donne un diamètre de 25,4 mm à 0,01 mm près. Le chargement d’un bloc tourné conserve le centre et la position de ses perçages.
- [x] Un DXF sans unité attend une confirmation. Les calques désélectionnés ne produisent aucun parcours.

## Tests et recette

- Charger deux plans cotés identiques en pouces et en mm puis comparer contours, perçages et calques.
- Tester une polyligne avec arc et une spline, puis un bloc récursif, des entités 3D et une unité absente. Vérifier les messages et l’absence de blocage.

## Point de vigilance

Une projection silencieuse peut superposer des entités. Demander une décision pour les éléments hors plan.

[Recette logicielle et captures](../validation-03c-04b.md)

## Points d’entrée

`src/shared/lib/DXFParser/`, `src/app/lib/threejs/ThreeDxfLoader.js`, `src/app/flux/editor/`, `test/`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
