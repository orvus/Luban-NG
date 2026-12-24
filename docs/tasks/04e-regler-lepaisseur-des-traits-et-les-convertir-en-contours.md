# 04E — Régler l’épaisseur des traits et les convertir en contours

**Statut** · todo

**Priorité** · P1

**Prérequis** · [04A](04a-importer-les-svg-a-leurs-dimensions-reelles.md), [04C](04c-diagnostiquer-les-defauts-des-contours.md)

**Domaines** · ui, import, laser, cnc

## Résultat attendu

Ajuster visuellement un motif sans quitter Luban NG, puis choisir entre une gravure sur l’axe et l’usinage de sa largeur réelle.

## Travail demandé

- Afficher la largeur actuelle en mm, avec réglage absolu ou proportionnel, saisie numérique et aperçu continu sur la sélection.
- Gérer extrémités, raccords, limites des angles et mise à l’échelle. Proposer la conversion du trait en un contour fermé ou une surface remplie.
- Conserver l’axe initial pour revenir au dessin source et distinguer l’épaisseur dessinée de la compensation de coupe.

## Critères d’acceptation

- [ ] Une ligne de 20 mm et de 2 mm d’épaisseur avec bouts droits produit un contour de 20 × 2 mm. En mode axe elle reste une trajectoire unique de 20 mm.
- [ ] Le changement d’épaisseur est visible avant validation. Annuler rétablit les largeurs propres à chaque objet sélectionné.

## Tests et recette

- Comparer des extrémités plates et rondes, une courbe et un cercle avec un trou central.
- Tester un groupe redimensionné, un trait de largeur nulle et un raccord aigu. Vérifier que la conversion ne provoque aucune double passe.

## Point de vigilance

Une épaisseur graphique ne représente ni la largeur du faisceau ni le diamètre de fraise. Garder ces valeurs séparées.

## Points d’entrée

`src/app/ui/SVGEditor/`, `src/shared/lib/SVGParser/AttributesParser.js`, `src/shared/lib/clipper/`, `src/app/models/SvgModel.ts`, `src/app/flux/operation-history/`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
