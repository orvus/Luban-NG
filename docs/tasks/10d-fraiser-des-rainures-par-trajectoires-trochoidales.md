# 10D — Fraiser des rainures par trajectoires trochoïdales

**Statut** · todo

**Priorité** · P2

**Prérequis** · [07H](07h-prevoir-des-entrees-en-rampe-et-en-helice.md), [10C](10c-generer-des-poches-avec-ilots-et-passes-concentriques.md)

**Domaines** · cnc, gcode

## Résultat attendu

Réduire les phases de rainurage pleine largeur en déplaçant progressivement la fraise par boucles contrôlées.

## Travail demandé

- Définir largeur du couloir, rayon de boucle, avance par boucle et recouvrement. Construire le parcours de centre dans la zone compensée.
- Adapter les boucles aux virages et aux extrémités, conserver le sens choisi et limiter l’erreur de discrétisation.
- Afficher l’enveloppe réellement usinée, les résidus et la longueur totale face à la stratégie traditionnelle.

## Critères d’acceptation

- [ ] Une rainure droite conserve sa largeur cible dans la tolérance définie sans dépassement aux extrémités.
- [ ] Une zone trop étroite pour les boucles est repérée et reste exclue tant que l’utilisateur n’a pas choisi une stratégie compatible.

## Tests et recette

- Comparer la géométrie balayée sur une rainure droite puis sur un virage à rayon variable.
- Tester une largeur égale au diamètre d’outil et une avance par boucle nulle. Vérifier la terminaison du calcul et l’absence de segments dégénérés.

## Point de vigilance

Une boucle dessinée dans le couloir ne garantit pas que son bord usiné y reste. Contrôler le rayon de fraise et les raccordements.

## Points d’entrée

`src/server/lib/cnc/`, `src/shared/lib/clipper/`, `src/server/services/task-manager/workers/generateToolPath.ts`, `src/app/ui/views/ToolPathConfigurations/cnc/CncParameters.jsx`, `src/server/lib/GcodeGenerator/GcodeGenerator.js`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
