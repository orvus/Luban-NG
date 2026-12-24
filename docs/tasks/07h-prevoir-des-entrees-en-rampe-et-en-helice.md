# 07H — Prévoir des entrées en rampe et en hélice

**Statut** · todo

**Priorité** · P1

**Prérequis** · [07D](07d-compenser-le-diametre-reel-et-choisir-le-cote-de-coupe.md)

**Domaines** · cnc, gcode

## Résultat attendu

Éviter une plongée verticale quand l’outil et la géométrie permettent une entrée progressive dans la poche.

## Travail demandé

- Proposer angle maximal, longueur disponible, diamètre d’hélice et pas vertical. Calculer le volume balayé avant la première passe.
- Adapter les tours à la profondeur réelle puis raccorder la trajectoire au fond de la passe. Discrétiser avec une tolérance explicite si les arcs ne sont pas pris en charge.
- Montrer les trajectoires refusées et demander une correction quand aucune entrée ne tient entre les parois et les îlots.

## Critères d’acceptation

- [ ] Une descente de 2,5 mm au pas de 1 mm par tour se termine exactement à 2,5 mm sans dépasser le pas demandé.
- [ ] Une rampe trop courte ne devient jamais une plongée verticale implicite. L’entrée reste dans la zone usinable après compensation.

## Tests et recette

- Vérifier numériquement l’angle maximal d’une rampe et la profondeur finale d’une hélice sur le G-code relu.
- Tester une poche étroite avec îlot, une valeur de pas nulle et un profil sans interpolation circulaire.

## Point de vigilance

L’hélice d’entrée utilise les axes XYZ dans une poche. Éviter toute confusion avec la gravure hélicoïdale autour de l’axe B.

## Points d’entrée

`src/app/ui/views/ToolPathConfigurations/cnc/CncParameters.jsx`, `src/server/lib/cnc/`, `src/server/lib/ToolPath/`, `src/server/services/task-manager/workers/generateToolPath.ts`, `src/server/lib/GcodeGenerator/GcodeGenerator.js`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
