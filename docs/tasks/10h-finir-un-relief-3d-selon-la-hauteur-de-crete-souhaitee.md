# 10H — Finir un relief 3D selon la hauteur de crête souhaitée

**Statut** · todo

**Priorité** · P2

**Prérequis** · [07G](07g-lier-lebauche-et-la-finition-avec-une-surepaisseur.md), [08D](08d-comparer-la-matiere-restante-au-modele-cible.md), [10B](10b-isoler-les-nouvelles-strategies-de-calcul-de-trajectoire.md)

**Domaines** · cnc, gcode, ui

## Résultat attendu

Choisir la finesse de finition d’un relief en fonction de la fraise sphérique et de l’état de surface visé.

## Travail demandé

- Proposer des passes parallèles, croisées ou par niveaux selon la pente. Calculer le pas théorique sur le plan tangent à partir du rayon et de la crête demandée.
- Adapter le pas aux changements de pente et aux limites du modèle. Repérer les régions inaccessibles depuis la direction d’usinage.
- Comparer à l’écran la longueur des parcours, le temps estimé et l’écart géométrique simulé pour chaque choix.

## Critères d’acceptation

- [ ] Pour un rayon de 2 mm et une crête théorique de 0,01 mm sur un plan, le pas maximal calculé est proche de 0,3995 mm.
- [ ] Une contre-dépouille inaccessible depuis le dessus est signalée. Une zone non simulable ne reçoit pas de valeur de précision garantie.

## Tests et recette

- Comparer le pas et l’écart simulé sur une surface plane puis sur une rampe et une calotte sphérique.
- Refuser un rayon nul et une tolérance incohérente. Vérifier qu’un relief existant garde sa stratégie d’origine.

## Point de vigilance

La crête théorique ne prédit pas la rugosité réelle. Afficher séparément le pas de calcul, la résolution du maillage et la limite géométrique estimée.

## Points d’entrée

`src/server/lib/ToolPathGenerator/MeshToolPath/`, `src/server/lib/MeshProcess/`, `src/server/lib/cnc/`, `src/app/ui/views/ToolPathConfigurations/cnc/CncParameters.jsx`, `src/server/lib/cnc/solidSimulation/`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
