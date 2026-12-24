# 04F — Éditer les nœuds, mesurer et positionner les motifs

**Statut** · todo

**Priorité** · P1

**Prérequis** · [04C](04c-diagnostiquer-les-defauts-des-contours.md), [03F](03f-positionner-les-objets-par-cotes-et-par-alignement.md)

**Domaines** · ui, cnc, laser

## Résultat attendu

Corriger une cote ou déplacer un perçage avec précision directement sur le plan de travail.

## Travail demandé

- Étendre les outils de dessin aux nœuds, poignées de Bézier, divisions, jonctions et simplifications sous tolérance.
- Réutiliser les mesures de 03E et le positionnement de 03F pour manipuler précisément les nœuds. Ajouter la saisie relative et l’accrochage aux poignées et à la grille.
- Aligner, répartir, dupliquer en réseau, tourner autour d’un pivot et réaliser une symétrie avec un aperçu des nouvelles coordonnées.

## Critères d’acceptation

- [ ] Un réseau de quatre perçages de pas 12 mm place les centres extrêmes à 36 mm. Modifier un seul diamètre préserve les trois autres.
- [ ] La simplification respecte la tolérance demandée et les points imposés. Les guides de cote ne figurent jamais dans les parcours.

## Tests et recette

- Déplacer un nœud de 0,20 mm sur un groupe transformé puis annuler et vérifier sa position locale et globale.
- Comparer un alignement sur centre et sur bord, puis une symétrie autour d’un pivot extérieur avec un objet verrouillé.

## Point de vigilance

La précision ne doit pas dépendre du zoom. Calculer en coordonnées du projet et arrondir uniquement les valeurs affichées.

## Points d’entrée

`src/app/ui/SVGEditor/svg-content/DrawGroup/`, `src/app/ui/SVGEditor/SVGCanvas.tsx`, `src/app/ui/widgets/CncLaserShared/TransformationSection.jsx`, `src/app/flux/operation-history/`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
