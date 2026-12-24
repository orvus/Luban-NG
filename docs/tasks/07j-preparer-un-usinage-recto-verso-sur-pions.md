# 07J — Préparer un usinage recto verso sur pions

**Statut** · todo

**Priorité** · P1

**Prérequis** · [07B](07b-guider-le-changement-manuel-de-fraise-et-le-recalage.md), [07I](07i-percer-une-serie-de-trous-avec-debourrage.md)

**Domaines** · cnc, ui, gcode

## Résultat attendu

Usiner les deux faces d’une même pièce avec des repères reproductibles et une séquence de retournement explicite.

## Travail demandé

- Définir le brut, l’axe de retournement et les pions de référence. Ajouter des repères visuels asymétriques pour identifier chaque face.
- Générer les étapes de perçage de référence, de recto puis de verso. Afficher la face vue par l’opérateur avant et après retournement.
- Recalculer XY et la hauteur en fonction du montage et de l’épaisseur mesurée. Exiger la vérification manuelle de chaque origine et préserver le bridage.

## Critères d’acceptation

- [ ] Pour un brut de 100 × 60 mm retourné autour de la médiane parallèle à Y, le point de face situé à 20 et 15 mm se retrouve à 80 et 15 mm dans le même cadre.
- [ ] Deux retournements identiques rétablissent le dessin initial. Les fichiers de chaque face portent un nom et un repère distincts.

## Tests et recette

- Aligner virtuellement deux demi-perçages d’une pièce asymétrique et mesurer leur écart sur les deux faces.
- Refuser deux pions confondus ou un montage incapable de se repositionner après retournement. Vérifier qu’aucune étape ne démarre seule.

## Point de vigilance

Une double symétrie peut rendre le dessin plausible tout en inversant les perçages. Contrôler un repère décentré avant chaque export.

## Points d’entrée

`src/app/ui/pages/cnc-main/modals/JobSetupView.tsx`, `src/app/models/ModelGroup2D.ts`, `src/app/toolpaths/ToolPathGroup.ts`, `src/app/ui/widgets/CncLaserOutput/Output.tsx`, `src/server/services/task-manager/workers/generateToolPath.ts`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
