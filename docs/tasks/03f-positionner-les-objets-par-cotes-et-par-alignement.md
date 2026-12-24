# 03F — Positionner les objets par cotes et par alignement

**Statut** · todo

**Priorité** · P1

**Prérequis** · [03A](03a-organiser-le-dessin-en-calques-nommes.md), [03C](03c-rendre-lhistorique-et-les-commandes-annuler-et-retablir-fiables.md), [03E](03e-mesurer-distances-angles-diametres-et-entraxes.md)

**Domaines** · ui, cnc, laser

## Résultat attendu

Ajuster précisément le placement d’un motif, d’une série de trous ou d’un contour sans modifier le repère machine.

## Travail demandé

- Permettre la saisie des dimensions, de la position et de l’angle par rapport au centre, à un coin ou à un point choisi. Proposer le verrouillage des proportions.
- Ajouter l’alignement sur un objet de référence, la répartition à entraxe ou intervalle constant et l’accrochage à une grille configurable.
- Prévisualiser le résultat et les dépassements avant validation. Regrouper les transformations dans l’historique et respecter les objets verrouillés.

## Critères d’acceptation

- [ ] La transformation maintient le point d’ancrage choisi. Les coordonnées restent identiques après réouverture et changement de zoom.
- [ ] Cinq centres répartis au pas de 12 mm couvrent 48 mm. Une seule annulation restaure la sélection et les positions initiales.

## Tests et recette

- Placer une pièce par son coin puis la tourner autour d’un perçage. Vérifier les coordonnées du centre de référence à 0,01 mm près.
- Tenter une répartition incompatible avec un objet verrouillé ou un intervalle impossible. Vérifier l’absence de déplacement partiel.

## Point de vigilance

Le repère d’édition du dessin et l’origine physique de la machine sont indépendants. Une transformation du dessin ne modifie aucun zéro machine.

## Points d’entrée

`src/app/ui/SVGEditor/`, `src/app/ui/widgets/CncLaserShared/`, `src/app/models/SVGActionsFactory.js`, `src/app/flux/operation-history/`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
