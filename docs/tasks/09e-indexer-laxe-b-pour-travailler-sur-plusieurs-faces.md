# 09E — Indexer l’axe B pour travailler sur plusieurs faces

**Statut** · todo

**Priorité** · P1

**Prérequis** · [07A](07a-exporter-un-fichier-cnc-par-etape-et-par-fraise.md), [09D](09d-simuler-les-mouvements-rotatifs-et-leurs-collisions.md)

**Domaines** · rotary, cnc, laser, gcode

## Résultat attendu

Programmer des plats, des perçages ou des gravures sur des faces successives en gardant B fixe pendant chaque opération.

## Travail demandé

- Définir les angles de travail et associer à chacun une face, une opération et une hauteur de référence. Prévisualiser le sens d’indexation.
- Séparer les coupes à B constant des rotations de repositionnement. Vérifier le retrait, la mise hors émission ou l’arrêt de broche et le rayon balayé du brut.
- Exporter un fichier identifié par position avec consigne de recalage à confirmer manuellement. Préserver les modes rotatifs continus existants.

## Critères d’acceptation

- [ ] Une pièce à quatre faces produit des étapes à 0°, 90°, 180° et 270°. Chaque opération de face conserve un angle constant durant la coupe.
- [ ] Un pivotement qui balayerait un obstacle est refusé. L’indexation manuelle reste explicite si le profil ne permet pas de mouvement coordonné.

## Tests et recette

- Contrôler quatre gravures identiques sur les faces d’un prisme et une face supplémentaire à un angle libre.
- Tester un angle doublé, une hauteur insuffisante et une reprise sans confirmation du zéro B.

## Point de vigilance

Le rayon à dégager pendant l’indexation peut dépasser la hauteur de la face courante. Utiliser l’enveloppe du brut complet.

## Points d’entrée

`src/app/toolpaths/ToolPathGroup.ts`, `src/app/ui/views/Cnc3DVisualizer/Env4Axis.jsx`, `src/server/lib/ToolPath/XToBToolPath.js`, `src/server/services/task-manager/workers/generateGcode.js`, `src/app/ui/widgets/CncLaserOutput/Output.tsx`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
