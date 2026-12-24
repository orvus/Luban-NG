# 07G — Lier l’ébauche et la finition avec une surépaisseur

**Statut** · todo

**Priorité** · P1

**Prérequis** · [07A](07a-exporter-un-fichier-cnc-par-etape-et-par-fraise.md), [07D](07d-compenser-le-diametre-reel-et-choisir-le-cote-de-coupe.md), [07F](07f-placer-et-deplacer-les-attaches-sur-le-contour.md)

**Domaines** · cnc, ui, gcode

## Résultat attendu

Retirer rapidement le volume principal puis finir les parois et le fond aux cotes prévues.

## Travail demandé

- Créer deux opérations liées à la même géométrie avec fraises, pas et avances indépendants. Distinguer les surépaisseurs radiale et axiale.
- Afficher séparément le volume à conserver sur les parois et au fond, puis les passes de finition. Propager les attaches et les îlots.
- Réévaluer les deux parcours si le brut, l’outil ou la géométrie change et conserver leur ordre dans l’export.

## Critères d’acceptation

- [ ] Une poche circulaire de diamètre 20 mm et profondeur 5 mm avec réserves de 0,2 mm par côté et 0,1 mm au fond mesure 19,6 mm sur 4,9 mm après ébauche.
- [ ] La finition retrouve la cote cible dans la tolérance du projet sans supprimer les attaches du contour.

## Tests et recette

- Comparer la poche de référence après chacune des deux opérations avec deux fraises de diamètres différents.
- Tester une réserve supérieure à la profondeur, une finition désactivée et une modification tardive de l’îlot.

## Point de vigilance

Le rayon de la fraise et la réserve de finition sont deux corrections distinctes. Les appliquer dans le repère du profil fini.

## Points d’entrée

`src/app/ui/views/ToolPathConfigurations/cnc/CncParameters.jsx`, `src/app/toolpaths/ToolPathGroup.ts`, `src/app/ui/widgets/CncLaserList/ToolPathList/ToolPathListBox.jsx`, `src/server/services/task-manager/workers/generateToolPath.ts`, `src/server/lib/cnc/`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
