# 04I — Répartir automatiquement les pièces sur plusieurs plaques

**Statut** · todo

**Priorité** · P1

**Prérequis** · [04H](04h-optimiser-limbrication-sur-une-plaque.md)

**Domaines** · ui, cnc, laser, gcode

## Résultat attendu

Préparer une série plus grande que le plateau et savoir exactement quelle plaque charger pour chaque fichier.

## Travail demandé

- Déclarer un stock de formats, quantités et contours compatibles, puis appliquer le placement de 04H en minimisant le nombre de plaques et ensuite la matière perdue.
- Afficher un onglet par plaque avec origine, ordre de chargement, pièces et reliquat. Permettre de figer une plaque et de recalculer les autres.
- Exporter un fichier ou un groupe de fichiers identifié par plaque avec un récapitulatif des quantités et des opérations.

## Critères d’acceptation

- [ ] Cinq carrés de 40 mm sur des plaques de 90 × 90 mm avec 2 mm de marge et d’écart sont répartis sur deux plaques. Chaque exemplaire figure exactement une fois.
- [ ] Si une seule plaque est disponible, un carré reste explicitement à placer. Le bilan ne présente jamais le lot comme complet.

## Tests et recette

- Répartir la série de cinq pièces, figer la première plaque, modifier la quantité puis contrôler la stabilité de la plaque figée.
- Recharger un projet avec deux formats et vérifier que chaque fichier contient uniquement les pièces et l’origine de sa plaque.

## Point de vigilance

Un mélange de repères peut déplacer la découpe hors du support. Isoler les origines, parcours et noms de fichiers par plaque.

## Points d’entrée

`src/app/ui/pages/CncLaserShared/`, `src/app/flux/project/`, `src/app/models/ModelGroup2D.ts`, `src/app/ui/widgets/CncLaserOutput/`, `src/app/toolpaths/ToolPathGroup.ts`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
