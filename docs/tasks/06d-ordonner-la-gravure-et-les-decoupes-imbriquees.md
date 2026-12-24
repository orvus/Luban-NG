# 06D — Ordonner la gravure et les découpes imbriquées

**Statut** · todo

**Priorité** · P1

**Prérequis** · [04C](04c-diagnostiquer-les-defauts-des-contours.md), [06B](06b-associer-les-couleurs-et-les-calques-aux-operations-laser.md)

**Domaines** · laser, gcode, ui

## Résultat attendu

Éviter de libérer une pièce avant la fin des détails situés à l’intérieur de son contour.

## Travail demandé

- Construire les relations d’inclusion entre contours fermés, y compris au sein d’un seul objet SVG. Programmer les gravures et marquages puis les découpes de l’intérieur vers l’extérieur.
- Numéroter les étapes sur le plan, permettre le verrouillage d’un ordre et signaler les conflits avec les dépendances ou les passes.
- Comparer l’ordre demandé à celui du G-code final et signaler tout réordonnancement incompatible par le moteur.

## Critères d’acceptation

- [ ] Une plaque portant un texte, deux perçages et une découpe extérieure est gravée avant les perçages, puis libérée en dernier. Les passes des perçages sont toutes terminées à ce stade.
- [ ] Un verrou qui impose deux ordres contradictoires indique les objets concernés. Des contours tangents ou croisés demandent une décision.

## Tests et recette

- Reproduire le cas du ticket 1758 sur un SVG monochrome avec trois contours imbriqués dans un même objet. Contrôler le fichier généré.
- Comparer deux pièces indépendantes puis deux contours qui se touchent. Modifier l’ordre, annuler et rouvrir le projet.

## Point de vigilance

L’ordre de la liste des objets ne garantit pas celui des mouvements. Vérifier les trajectoires exportées en mode multi-passes.

## Points d’entrée

`src/app/toolpaths/ToolPathGroup.ts`, `src/app/ui/widgets/CncLaserList/ToolPathList/`, `src/server/services/task-manager/workers/generateToolPath.ts`, `src/server/services/task-manager/workers/generateGcode.js`, `src/shared/lib/gcodeParser.js`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
