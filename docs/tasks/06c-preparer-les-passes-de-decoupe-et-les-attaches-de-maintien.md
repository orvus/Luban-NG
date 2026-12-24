# 06C — Préparer les passes de découpe et les attaches de maintien

**Statut** · todo

**Priorité** · P1

**Prérequis** · [03B](03b-piloter-les-operations-independamment-des-calques.md), [04C](04c-diagnostiquer-les-defauts-des-contours.md), [05C](05c-associer-les-reglages-a-la-machine-au-materiau-et-a-loutil.md), [06A](06a-mesurer-la-largeur-de-coupe-et-choisir-un-jeu-dassemblage.md)

**Domaines** · laser, ui, gcode

## Résultat attendu

Garder les petites pièces en place jusqu’à la fin et contrôler chaque passage du faisceau.

## Travail demandé

- Afficher et modifier les paramètres par passe avec valeurs héritées du profil, décalage focal cumulé, vitesse et puissance.
- Placer des attaches manuellement ou automatiquement sur des portions adaptées, avec nombre, largeur, espacement et exclusion des angles.
- Visualiser les interruptions du faisceau sur chaque passe. Vérifier que les déplacements et abaissements Z respectent le profil du montage.

## Critères d’acceptation

- [ ] Sur un contour de trois passes, les deux attaches sélectionnées sont préservées sur les trois passages et apparaissent au même endroit dans l’aperçu.
- [ ] Une passe dont le décalage cumulé sort de la plage possible est identifiée avant export. Les anciens parcours uniformes conservent leurs valeurs.

## Tests et recette

- Lire le G-code d’un carré avec deux attaches et trois passes puis vérifier les sections sans émission et les positions en Z.
- Tester une attache plus longue que son segment, des attaches superposées et une courbe fermée dont le départ coïncide avec une attache.

## Point de vigilance

Une attache brûlée au dernier passage libère la pièce prématurément. Valider ses interruptions sur le G-code produit.

## Points d’entrée

`src/app/ui/views/ToolPathConfigurations/laser/`, `src/app/toolpaths/ToolPath.ts`, `src/server/services/task-manager/workers/generateToolPath.ts`, `src/server/services/task-manager/workers/generateGcode.js`, `test/`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
