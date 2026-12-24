# 13H — Exécuter les calculs en arrière-plan et permettre leur annulation

**Statut** · todo

**Priorité** · P2

**Prérequis** · [00B](00b-constituer-un-corpus-de-non-regression-sans-machine.md), [03B](03b-piloter-les-operations-independamment-des-calques.md), [13A](13a-simplifier-les-espaces-de-travail-cnc-et-laser.md)

**Domaines** · ui, perf, test

## Résultat attendu

Conserver une interface réactive pendant les imports lourds, la génération des parcours et la simulation.

## Travail demandé

- Mesurer les durées, la mémoire et le temps de réponse sur un grand SVG, une image et un relief de référence. Séparer attente, calcul, transfert et rendu.
- Confier les traitements coûteux aux tâches de fond, limiter leur concurrence, afficher progression et annulation. Réutiliser les résultats dont les entrées sont inchangées.
- Associer chaque résultat au document et à sa révision. Libérer les ressources après annulation, ignorer les réponses tardives et conserver les dernières données valides clairement identifiées.

## Critères d’acceptation

- [ ] Sur le corpus et le poste de référence documentés, l’interface accuse réception d’une demande d’annulation en moins de 250 ms. Le statut distingue demande reçue et calcul effectivement arrêté.
- [ ] Relancer une opération modifiée ne recalcule pas les étapes indépendantes encore valides. Une série de calculs annulés ne laisse ni tâche en attente ni accumulation de fichiers temporaires.

## Tests et recette

- Interrompre successivement import, génération et simulation puis ouvrir un second document. Vérifier le nettoyage et l’absence de résultat injecté dans le mauvais projet.
- Comparer dix cycles identiques avec et sans réutilisation des résultats. Relever les pics de mémoire, le délai de réponse et l’identité des trajectoires finales.

## Point de vigilance

Annuler un calcul local n’arrête pas un usinage en cours. Séparer les commandes, les libellés et les états de ces deux actions.

## Points d’entrée

`src/app/lib/manager/workerManager.ts`, `src/app/lib/manager/ProgressManager.ts`, `src/server/services/task-manager/TaskManager.ts`, `src/server/services/task-manager/workers/`, `src/app/workers/`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
