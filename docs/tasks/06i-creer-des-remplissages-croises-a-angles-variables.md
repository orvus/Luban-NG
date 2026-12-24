# 06I — Créer des remplissages croisés à angles variables

**Statut** · todo

**Priorité** · P1

**Prérequis** · [04G](04g-combiner-les-formes-et-decaler-leurs-contours.md), [05C](05c-associer-les-reglages-a-la-machine-au-materiau-et-a-loutil.md), [06D](06d-ordonner-la-gravure-et-les-decoupes-imbriquees.md)

**Domaines** · laser, ui, gcode

## Résultat attendu

Contrôler la texture d’une gravure vectorielle en ajustant indépendamment plusieurs familles de hachures.

## Travail demandé

- Ajouter à chaque famille son angle, son pas, son déphasage, son sens de balayage, sa vitesse et sa puissance. Proposer des angles liés ou libres.
- Découper les hachures aux limites des formes et des évidements. Prévoir un aperçu par famille et un avertissement sur les zones très recouvertes.
- Conserver la priorité des gravures avant les découpes et vérifier les limites utiles lors des débordements de balayage.

## Critères d’acceptation

- [ ] Un cadre rempli à 30° et 120° conserve son centre vide et ses deux orientations. Masquer une famille avant génération supprime ses trajets.
- [ ] Un angle de 180° reproduit le même axe de lignes que 0°. Un pas nul ou une densité hors limites empêche la génération avec une explication.

## Tests et recette

- Vérifier la direction, le pas et les intersections avec un polygone concave et deux trous à différentes échelles.
- Comparer un ancien remplissage horizontal à la nouvelle famille unique puis tester deux familles presque confondues et un motif au bord du plateau.

## Point de vigilance

Les croisements augmentent l’exposition locale. Présenter le cumul des passages et ne pas recopier une puissance de découpe sur un remplissage.

## Points d’entrée

`src/app/ui/views/ToolPathConfigurations/laser/`, `src/server/lib/ToolPathGenerator/SVGFill.js`, `src/server/services/task-manager/workers/generateToolPath.ts`, `src/app/ui/widgets/LaserVisualizer/`, `test/`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
