# 03E — Mesurer distances, angles, diamètres et entraxes

**Statut** · review

**Priorité** · P1

**Prérequis** · [03A](03a-organiser-le-dessin-en-calques-nommes.md)

**Domaines** · ui, data, cnc, laser

## Résultat attendu

Vérifier directement dans l’éditeur les cotes d’une pièce, les perçages et leur alignement avant de générer un parcours.

## Travail demandé

- Ajouter un outil de mesure avec accrochage aux extrémités, centres, intersections et projections. Afficher le point retenu et permettre de désactiver temporairement l’accrochage.
- Afficher longueur, écarts X et Y, angle entre deux segments, rayon, diamètre et entraxe. Appliquer les transformations du modèle avant le calcul et indiquer les unités.
- Autoriser des cotes persistantes sur un calque d’annotation exclu de la fabrication. Signaler une référence supprimée et distinguer un cercle exact d’une approximation.

## Critères d’acceptation

- [x] Une diagonale de 30 × 40 mm affiche 50 mm. Deux perçages de 6 mm espacés de 20 mm entre centres donnent un entraxe de 20 mm à tous les niveaux de zoom.
- [x] Les cotes enregistrées suivent les transformations et ne produisent aucun parcours. Une ellipse ne reçoit pas un diamètre circulaire unique.

## Tests et recette

- Mesurer un angle droit et un angle de 45° avant et après rotation globale. Tester deux cercles dans des groupes transformés.
- Étirer un cercle sur un seul axe puis supprimer un point coté. Vérifier les avertissements et comparer les commandes exportées avec et sans annotations.

## Point de vigilance

Une mesure à l’écran dépend du zoom et de la densité de pixels. Calculer dans le repère physique du modèle et n’arrondir que l’affichage.

## Vérification de la branche

[Recette, captures et limites des contrôles 04A et 03E](../validation-04a-03e.md)

Les essais ciblés et les composants isolés sous Electron ont été vérifiés. La réouverture des archives et la comparaison finale des exports dans l’application complète restent à contrôler.

## Points d’entrée

`src/app/ui/SVGEditor/`, `src/app/ui/widgets/CanvasToolbar/`, `src/app/models/ModelGroup2D.ts`, `src/app/lib/units.js`, `src/shared/lib/math/`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
