# 07I — Percer une série de trous avec débourrage

**Statut** · todo

**Priorité** · P1

**Prérequis** · [03B](03b-piloter-les-operations-independamment-des-calques.md), [05B](05b-constituer-une-bibliotheque-de-fraises-et-de-porte-outils.md), [07A](07a-exporter-un-fichier-cnc-par-etape-et-par-fraise.md)

**Domaines** · cnc, gcode, ui

## Résultat attendu

Programmer des perçages simples et profonds à partir de centres ou de cercles sélectionnés.

## Travail demandé

- Dédupliquer les centres selon une tolérance visible et distinguer perçage au diamètre de l’outil et alésage par interpolation.
- Configurer profondeur, incrément, hauteur de retrait et niveau de dégagement entre trous. Générer des mouvements explicites compatibles avec le profil.
- Montrer le fond réel de chaque trou et signaler la longueur utile insuffisante ou une traversée imprévue.

## Critères d’acceptation

- [ ] Pour une profondeur de 7 mm et un débourrage tous les 3 mm, les fonds successifs sont à 3, 6 et 7 mm avec retrait entre les descentes.
- [ ] Le déplacement latéral entre trous intervient au niveau de dégagement. Aucune commande de cycle non prise en charge ne figure dans le fichier.

## Tests et recette

- Analyser les mouvements d’une grille de quatre trous comprenant un centre sélectionné deux fois.
- Tester l’incrément supérieur à la profondeur, le trou borgne dépassé et une fraise sans capacité de plongée.

## Point de vigilance

Le diamètre demandé ne se déduit pas de la position du centre. Exiger une opération adaptée si le trou diffère de l’outil.

## Points d’entrée

`src/app/ui/views/ToolPathConfigurations/cnc/CncParameters.jsx`, `src/app/models/ModelGroup2D.ts`, `src/server/services/task-manager/workers/generateToolPath.ts`, `src/server/lib/cnc/`, `src/server/lib/GcodeGenerator/GcodeGenerator.js`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
