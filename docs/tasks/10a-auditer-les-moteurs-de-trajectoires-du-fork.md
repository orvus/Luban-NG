# 10A — Auditer les moteurs de trajectoires du fork

**Statut** · todo

**Priorité** · P2

**Prérequis** · [00B](00b-constituer-un-corpus-de-non-regression-sans-machine.md), [02A](02a-lire-le-g-code-final-et-reconstituer-les-mouvements.md), [03B](03b-piloter-les-operations-independamment-des-calques.md)

**Domaines** · cnc, laser, infra, docs

## Résultat attendu

Identifier le composant qui calcule chaque trajectoire et les possibilités d’extension avant de modifier la génération CNC.

## Travail demandé

- Tracer les appels depuis les paramètres de l’opération jusqu’au fichier final. Distinguer les appels à Lunar, les générateurs locaux, la simulation et les traitements particuliers du Gerber.
- Inventorier versions, dépendances, licences, formats intermédiaires, unités et capacités effectivement vérifiées sur les plateformes visées.
- Documenter pour chaque stratégie le point d’intégration retenu, les limites et les cas où conserver le moteur historique.

## Critères d’acceptation

- [ ] Une matrice associe chaque mode CNC 2D, relief, maillage et rotatif à son moteur vérifié ou à un statut non confirmé.
- [ ] Un exemple reproductible par famille conserve les entrées, la version du moteur, les mouvements relus et les divergences entre aperçu et export.

## Tests et recette

- Comparer pour une poche, un relief et un cylindre les données avant et après le calcul puis relire les fichiers finaux hors machine.
- Simuler un moteur absent et vérifier que le mode indisponible est identifié sans bloquer la consultation des projets.

## Point de vigilance

La présence d’une classe dans le dépôt ne prouve pas qu’elle générera le parcours. Appuyer chaque attribution sur une trace d’appel.

## Points d’entrée

`src/server/services/task-manager/workers/generateToolPath.ts`, `src/server/slicer/call-engine.js`, `src/server/lib/ToolPathGenerator/`, `src/server/services/task-manager/workers/generateGcode.js`, `package.json`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
