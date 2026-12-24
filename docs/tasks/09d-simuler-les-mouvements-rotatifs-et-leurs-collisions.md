# 09D — Simuler les mouvements rotatifs et leurs collisions

**Statut** · todo

**Priorité** · P1

**Prérequis** · [08F](08f-detecter-les-collisions-sur-tout-le-trajet-de-la-tete.md), [09B](09b-synchroniser-la-vue-deroulee-et-la-vue-3d-en-temps-reel.md), [09C](09c-modeliser-les-mors-la-contre-pointe-et-le-brut-en-rotation.md)

**Domaines** · rotary, cnc, laser, machine

## Résultat attendu

Contrôler la pièce et le montage pendant une rotation seule ou combinée aux déplacements de la tête.

## Travail demandé

- Transformer en continu les volumes dans le repère de la pièce pour les mouvements XYZB. Borner l’écart d’interpolation selon le rayon maximal et la précision demandée.
- Simuler les enlèvements radiaux accessibles ou la trace laser. Marquer les géométries que ce modèle de matière ne peut représenter.
- Vérifier mors, mandrin, contre-pointe, porte-outil et corps de tête sur les coupes, rapides et indexations. Afficher angle, tour et ligne du premier contact.

## Critères d’acceptation

- [ ] Un mors qui heurte le porte-outil au milieu d’un demi-tour provoque une alerte même si les positions initiale et finale sont libres.
- [ ] Relire deux tours complets avec le même angle final analyse les deux tours. La contre-pointe reste contrôlée quand la broche est arrêtée.

## Tests et recette

- Comparer une rainure axiale puis annulaire avec les profondeurs théoriques dans la limite de résolution.
- Tester une rotation combinée à une translation, une inversion B et une fraise courte dont seul l’écrou touche le montage.

## Point de vigilance

Ne pas assimiler la surface d’un cylindre au brut plan du simulateur historique. Une zone hors modèle reste indéterminée.

## Points d’entrée

`src/app/ui/views/Cnc3DVisualizer/Env4Axis.jsx`, `src/server/lib/cnc/solidSimulation/`, `src/server/services/task-manager/workers/generateSolidSimulation.ts`, `src/server/lib/ToolPath/XToBToolPath.js`, `src/app/ui/widgets/WorkspaceVisualizer/ToolHead.js`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
