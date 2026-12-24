# 08I — Limiter la mémoire et accélérer les retours dans la simulation

**Statut** · todo

**Priorité** · P1

**Prérequis** · [08C](08c-afficher-progressivement-la-matiere-retiree-du-brut.md), [08G](08g-visualiser-lexposition-laser-et-les-passages-cumules.md)

**Domaines** · perf, cnc, laser, test

## Résultat attendu

Revenir dans une longue simulation sans recalculer systématiquement toutes les passes ni bloquer l’interface.

## Travail demandé

- Calculer hors du fil d’interface et stocker des instantanés par opération avec un budget mémoire réglable. Invalider uniquement les états dépendant des changements.
- Proposer une résolution d’aperçu et une résolution détaillée en affichant consommation prévue et précision. Dissocier rendu et détection de collision.
- Instrumenter le temps de calcul, les recherches temporelles et la mémoire maximale sur un jeu de fichiers de référence.

## Critères d’acceptation

- [ ] Une recherche reprend depuis le dernier instantané valide et reproduit le résultat d’une lecture complète à même résolution.
- [ ] Le cache respecte son budget après éviction. Une annulation ou un changement de projet empêche tout résultat tardif de remplacer la scène courante.

## Tests et recette

- Mesurer vingt déplacements du curseur sur un fichier de 100 000 mouvements et comparer temps médian et pic mémoire avec une lecture depuis le début.
- Abaisser le budget au-dessous de la taille d’un instantané puis annuler en cours de calcul. Vérifier la libération des ressources et le maintien des alertes.

## Point de vigilance

Une résolution réduite ne peut pas effacer un diagnostic de collision. Conserver les données de contrôle séparées des maillages d’affichage.

## Points d’entrée

`src/server/services/task-manager/workerManager.ts`, `src/server/services/task-manager/workers/generateSolidSimulation.ts`, `src/server/lib/cnc/solidSimulation/runSolidSimulation.ts`, `src/app/lib/renderer/SolidSimRenderer.js`, `test/solidSimulation.js`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
