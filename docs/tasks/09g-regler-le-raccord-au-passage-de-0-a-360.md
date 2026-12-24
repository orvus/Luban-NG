# 09G — Régler le raccord au passage de 0° à 360°

**Statut** · todo

**Priorité** · P1

**Prérequis** · [09D](09d-simuler-les-mouvements-rotatifs-et-leurs-collisions.md), [09F](09f-repartir-des-motifs-par-angle-et-par-decalage-axial.md)

**Domaines** · rotary, laser, cnc, gcode

## Résultat attendu

Faire le tour d’une pièce sans laisser de bande vide, doubler la gravure ou imposer une rotation parasite.

## Travail demandé

- Déplacer la ligne de raccord et montrer les bandes voisines sur le développé. Calculer le jeu ou le chevauchement en millimètres et degrés.
- Préserver la continuité des trajectoires traversantes avec des angles non réduits. Découper uniquement les éléments qui exigent un repositionnement contrôlé.
- Proposer une éprouvette de fermeture de tour et enregistrer la correction de circonférence mesurée pour ce montage. Conserver une géométrie physique distincte.

## Critères d’acceptation

- [ ] Un trait allant de 359° à 1° dans le sens positif parcourt 2° et conserve son sens. Un parcours explicitement prévu sur deux tours reste entier.
- [ ] Au raccord, chaque ligne du motif est traitée une seule fois sauf recouvrement explicitement demandé et visualisé.

## Tests et recette

- Comparer le développé et le G-code relu pour un texte vectoriel puis une image tramée centrés sur le raccord.
- Déplacer la jonction hors d’un logo et vérifier le nombre de passes, la largeur restante et la conservation du diamètre physique.

## Point de vigilance

Ne jamais utiliser une correction visuelle pour réduire la taille du brut lors du calcul de collision.

## Points d’entrée

`src/server/lib/ToolPath/XToBToolPath.js`, `src/app/ui/views/Cnc3DVisualizer/Env4Axis.jsx`, `src/server/services/task-manager/workers/generateToolPath.ts`, `src/server/lib/GcodeGenerator/GcodeGenerator.js`, `src/app/ui/widgets/LaserVisualizer/Visualizer.tsx`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
