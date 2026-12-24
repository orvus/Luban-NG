# 09B — Synchroniser la vue déroulée et la vue 3D en temps réel

**Statut** · todo

**Priorité** · P1

**Prérequis** · [09A](09a-definir-un-repere-rotatif-commun-au-laser-et-a-la-cnc.md), [08B](08b-piloter-la-simulation-avec-lecture-pause-et-curseur.md)

**Domaines** · rotary, ui, cnc, laser

## Résultat attendu

Placer un motif sur la surface à plat tout en voyant sa position sur la pièce qui tourne.

## Travail demandé

- Afficher les deux vues simultanément avec le même curseur, la même sélection et un repère visible du zéro angulaire.
- Propager une translation, une rotation ou un redimensionnement dans les deux sens sans recréer la géométrie source. Afficher la largeur développée et l’angle couvert.
- Relier le curseur de simulation à la pièce en rotation et à la ligne du dessin déroulé. Distinguer la projection de travail du G-code déjà recalculé.

## Critères d’acceptation

- [ ] Déplacer un texte d’un quart de circonférence le déplace de 90° dans la scène dès la modification, sans générer de G-code.
- [ ] Un clic sur un objet au dos du cylindre sélectionne le bon élément à plat. La lecture indique aussi le numéro de tour.

## Tests et recette

- Déplacer un motif à cheval sur le zéro angulaire et vérifier une sélection unique sur les deux vues.
- Annuler un changement de diamètre et rouvrir le projet en mode laser puis CNC. Comparer les positions et le sens des textes.

## Point de vigilance

Les doubles visuels près du raccord servent à comprendre la continuité. Ne jamais les ajouter aux opérations exportées.

## Points d’entrée

`src/app/ui/views/Cnc3DVisualizer/Env4Axis.jsx`, `src/app/ui/views/Cnc3DVisualizer/Cnc3DVisualizer.jsx`, `src/app/ui/widgets/CNCVisualizer/Visualizer.tsx`, `src/app/ui/widgets/LaserVisualizer/Visualizer.tsx`, `src/server/lib/ToolPath/XToBToolPath.js`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
