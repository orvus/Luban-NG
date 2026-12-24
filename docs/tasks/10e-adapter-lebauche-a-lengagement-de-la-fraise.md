# 10E — Adapter l’ébauche à l’engagement de la fraise

**Statut** · todo

**Priorité** · P2

**Prérequis** · [08D](08d-comparer-la-matiere-restante-au-modele-cible.md), [10C](10c-generer-des-poches-avec-ilots-et-passes-concentriques.md), [10D](10d-fraiser-des-rainures-par-trajectoires-trochoidales.md)

**Domaines** · cnc, perf, gcode

## Résultat attendu

Éviter de charger brutalement la fraise dans les angles d’une poche dont la matière restante évolue à chaque passe.

## Travail demandé

- Suivre localement la matière restante et estimer l’engagement radial ou angulaire de l’outil le long du trajet. Exposer la grandeur choisie et sa limite.
- Réduire localement le pas ou ajouter une boucle lorsque l’engagement estimé dépasse la cible. Distinguer les entrées et les reprises après retrait.
- Borner les itérations et afficher les zones où la cible ne peut être respectée avec l’outil et la résolution sélectionnés.

## Critères d’acceptation

- [ ] Le rapport distingue engagement cible, maximum estimé et portions non évaluées. Les dépassements non résolus sont localisés.
- [ ] Dans un angle rentrant du cas de référence, le pas est adapté avant la surcharge simulée et le volume protégé reste intact.

## Tests et recette

- Comparer l’engagement sur une même poche en trajectoire concentrique puis adaptative avec une grille indépendante plus fine.
- Tester un cul-de-sac, un engagement irréalisable, une annulation et un budget de calcul épuisé. Aucun parcours incomplet n’est exporté.

## Point de vigilance

L’engagement géométrique ne mesure pas l’effort réel de coupe. Ne pas modifier automatiquement les conditions de coupe de la machine.

## Points d’entrée

`src/server/lib/cnc/`, `src/server/lib/cnc/solidSimulation/`, `src/server/services/task-manager/workers/generateToolPath.ts`, `src/app/ui/views/ToolPathConfigurations/cnc/CncParameters.jsx`, `src/server/services/task-manager/workerManager.ts`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
