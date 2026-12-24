# 09I — Tracer une hélice continue autour du brut

**Statut** · todo

**Priorité** · P1

**Prérequis** · [09D](09d-simuler-les-mouvements-rotatifs-et-leurs-collisions.md), [09G](09g-regler-le-raccord-au-passage-de-0-a-360.md)

**Domaines** · rotary, laser, cnc, gcode

## Résultat attendu

Réaliser une rainure ou un motif en spirale combinant déplacement axial et rotation de plusieurs tours.

## Travail demandé

- Définir départ, sens, pas axial, longueur, nombre de tours et éventuels départs multiples. Déduire la grandeur manquante et refuser les valeurs contradictoires.
- Calculer le trajet dans le repère déroulé puis les coordonnées Y et B continues. Contrôler la vitesse à la surface selon le profil d’avance mixte.
- Afficher le dernier tour partiel et les intervalles entre spires. Vérifier les marges près des deux extrémités avant l’export.

## Critères d’acceptation

- [ ] Une hélice de 25 mm au pas de 10 mm parcourt 2,5 tours soit 900° et finit exactement à la position axiale demandée.
- [ ] Changer la main de l’hélice inverse la rotation sans modifier la longueur axiale. Aucun retour intempestif à zéro ne traverse la matière.

## Tests et recette

- Relire une hélice à deux départs décalés de 180° et comparer leur écart axial et leur sens.
- Tester un pas nul, un espacement inférieur à la largeur de coupe et une avance mixte dont l’interprétation est inconnue.

## Point de vigilance

Une rotation en degrés et une translation en millimètres ne s’additionnent pas directement. Refuser un export dont la vitesse de surface ne peut être encadrée.

## Points d’entrée

`src/server/lib/ToolPath/XToBToolPath.js`, `src/server/lib/ToolPath/`, `src/server/services/task-manager/workers/generateToolPath.ts`, `src/server/lib/GcodeGenerator/GcodeGenerator.js`, `src/app/ui/views/Cnc3DVisualizer/Env4Axis.jsx`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
