# 08A — Relire les fichiers exportés pour construire la simulation

**Statut** · todo

**Priorité** · P1

**Prérequis** · [02A](02a-lire-le-g-code-final-et-reconstituer-les-mouvements.md), [03B](03b-piloter-les-operations-independamment-des-calques.md), [07A](07a-exporter-un-fichier-cnc-par-etape-et-par-fraise.md)

**Domaines** · cnc, laser, gcode

## Résultat attendu

Simuler les mouvements effectivement écrits dans les fichiers CNC et laser, y compris les liaisons et les changements de phase.

## Travail demandé

- Réutiliser le lecteur commun du G-code final pour constituer la suite ordonnée de mouvements, états de l’outil, puissances, avances et arrêts.
- Associer chaque intervalle au fichier, à la ligne, à la passe, à l’opération et au repère. Préserver les instructions sans mouvement et les états inconnus.
- Calculer une durée estimée selon les capacités connues et séparer les interventions de durée inconnue du temps de déplacement.

## Critères d’acceptation

- [ ] Le nombre de mouvements et leurs positions finales correspondent à la relecture de chaque fichier, y compris les mouvements de début et de fin.
- [ ] Une instruction non interprétée qui modifie le repère marque la suite comme indéterminée. Une pause manuelle interdit de présenter une durée totale certaine.

## Tests et recette

- Comparer la chronologie reconstruite avec une séquence de référence mêlant modes absolu et relatif, arc, attente et arrêt de broche.
- Importer un programme externe sans noms d’opération puis réordonner deux fichiers du manifeste et vérifier le diagnostic.

## Point de vigilance

Le simulateur du fork lit aussi des parcours intermédiaires. Distinguer visiblement cet aperçu du contrôle après export et ne jamais envoyer un mouvement à la machine.

## Points d’entrée

`src/shared/lib/gcodeInterpreter.js`, `src/shared/lib/gcodeToolPath.js`, `src/app/flux/workspace/actions-gcode.ts`, `src/server/services/task-manager/workers/generateSolidSimulation.ts`, `src/server/services/task-manager/workers/generateGcode.js`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
