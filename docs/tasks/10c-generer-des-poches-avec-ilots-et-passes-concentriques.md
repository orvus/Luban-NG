# 10C — Générer des poches avec îlots et passes concentriques

**Statut** · todo

**Priorité** · P2

**Prérequis** · [07G](07g-lier-lebauche-et-la-finition-avec-une-surepaisseur.md), [07H](07h-prevoir-des-entrees-en-rampe-et-en-helice.md), [10B](10b-isoler-les-nouvelles-strategies-de-calcul-de-trajectoire.md)

**Domaines** · cnc, gcode

## Résultat attendu

Évider une forme complexe en conservant ses bossages et en limitant les déplacements inutiles entre les passes.

## Travail demandé

- Construire les zones usinables après compensation et surépaisseur. Respecter les trous imbriqués et les composantes dissociées.
- Proposer balayage ou décalages concentriques, recouvrement, sens de fraisage et ordre de traitement des îlots.
- Relier les passes dans la matière déjà dégagée ou prévoir un retrait contrôlé. Montrer les régions trop étroites à reprendre.

## Critères d’acceptation

- [ ] Dans une poche à deux îlots, les volumes protégés restent intacts et le fond atteint la profondeur visée sur toute la portion accessible.
- [ ] Un étranglement plus étroit que la fraise scinde la poche sans créer de liaison traversant la paroi.

## Tests et recette

- Comparer la matière restante sur une poche rectangulaire avec îlot circulaire selon les deux stratégies.
- Tester des contours inversés, une poche divisée par un passage trop étroit et un recouvrement qui annulerait le pas.

## Point de vigilance

Une liaison entre deux centres accessibles peut heurter un îlot. Vérifier le volume balayé par la fraise sur toute la liaison.

## Points d’entrée

`src/shared/lib/clipper/`, `src/server/lib/cnc/`, `src/server/services/task-manager/workers/generateToolPath.ts`, `src/app/ui/views/ToolPathConfigurations/cnc/CncParameters.jsx`, `src/server/lib/cnc/solidSimulation/`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
