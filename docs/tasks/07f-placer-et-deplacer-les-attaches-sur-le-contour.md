# 07F — Placer et déplacer les attaches sur le contour

**Statut** · todo

**Priorité** · P1

**Prérequis** · [07D](07d-compenser-le-diametre-reel-et-choisir-le-cote-de-coupe.md)

**Domaines** · cnc, ui, gcode

## Résultat attendu

Maintenir la pièce pendant le détourage en choisissant précisément les zones où laisser de la matière.

## Travail demandé

- Compléter la répartition automatique existante par un clic sur le contour compensé. Permettre le déplacement, la suppression et le verrouillage de chaque attache.
- Définir largeur, hauteur résiduelle et profil droit ou progressif. Afficher la matière conservée sur les dernières passes.
- Conserver les positions sur la géométrie source et signaler toute attache devenue ambiguë après modification.

## Critères d’acceptation

- [ ] Deux attaches manuelles de 4 mm de large sur un brut de 6 mm conservent 1 mm si cette hauteur est demandée, même avec une surcoupe dans le martyr.
- [ ] Une rotation du dessin conserve les positions relatives. Supprimer le segment porteur exige un nouveau placement.

## Tests et recette

- Relire le Z des passes intermédiaires et finales sur un contour fermé dont une attache chevauche le point de départ.
- Recharger un ancien projet à espacement automatique puis tester deux attaches qui se chevauchent sur un petit rayon.

## Point de vigilance

La hauteur est mesurée depuis le dessous du brut. Une profondeur cible au-delà du brut ne doit pas réduire l’épaisseur résiduelle.

## Points d’entrée

`src/app/ui/views/ToolPathConfigurations/cnc/CncParameters.jsx`, `src/app/ui/widgets/CNCVisualizer/Visualizer.tsx`, `src/server/services/task-manager/workers/generateToolPath.ts`, `src/app/toolpaths/ToolPath.ts`, `src/server/lib/ToolPathGenerator/`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
