# 08B — Piloter la simulation avec lecture, pause et curseur

**Statut** · todo

**Priorité** · P1

**Prérequis** · [08A](08a-relire-les-fichiers-exportes-pour-construire-la-simulation.md)

**Domaines** · ui, cnc, laser, gcode

## Résultat attendu

Revoir un passage précis, ralentir une entrée délicate et retrouver immédiatement la ligne qui commande le déplacement.

## Travail demandé

- Ajouter lecture, pause, pas suivant ou précédent, vitesses de lecture et curseur temporel avec sélection par opération, outil et passe.
- Animer la position de la tête, mettre en évidence les rapides, les plongées et les passes actives. Afficher XYZ, outil, vitesse, puissance ou rotation selon la tête.
- Synchroniser trajectoire, ligne source et chronologie dans les deux sens. Garder les arrêts manuels visibles lors d’une lecture accélérée.

## Critères d’acceptation

- [ ] Un saut à mi-parcours d’un segment linéaire de vitesse constante place la tête à son milieu. Une pause fige le mouvement et les valeurs.
- [ ] À vitesse de lecture multipliée par quatre, la durée simulée, la position finale et les valeurs du fichier restent identiques.

## Tests et recette

- Tester les contrôles avec une horloge simulée et vérifier la ligne active à chaque changement de passe.
- Reculer sur une pause d’intervention et naviguer dans un fichier vide ou constitué uniquement de commentaires.

## Point de vigilance

Les commandes de lecture sont strictement locales. Les distinguer des commandes machine, y compris au clavier.

## Points d’entrée

`src/app/ui/widgets/WorkspaceVisualizer/Visualizer.jsx`, `src/app/ui/widgets/WorkspaceVisualizer/ToolHead.js`, `src/app/ui/widgets/GCode/GCode.jsx`, `src/app/ui/pages/CncLaserShared/ProjectRightView.tsx`, `src/app/workers/GcodeToBufferGeometry/GcodeToBufferGeometryWorkspace.ts`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
