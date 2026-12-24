# 09H — Adapter la gravure et la coupe aux troncs de cône

**Statut** · todo

**Priorité** · P1

**Prérequis** · [09D](09d-simuler-les-mouvements-rotatifs-et-leurs-collisions.md), [09G](09g-regler-le-raccord-au-passage-de-0-a-360.md)

**Domaines** · rotary, laser, cnc, gcode

## Résultat attendu

Placer un motif sur une pièce conique en tenant compte de la variation de circonférence et de hauteur le long de l’axe.

## Travail demandé

- Saisir les deux diamètres et leur distance axiale. Calculer le rayon local, la pente et le développé du tronc de cône avec son orientation.
- Offrir un choix explicite entre largeur réelle constante et ouverture angulaire constante. Afficher la déformation et les limites de mise au point ou d’accès de l’outil.
- Générer le suivi de hauteur uniquement pour les combinaisons de tête et d’axes compatibles, après contrôle des courses et du dégagement. Sinon conserver l’aperçu avec motif du refus.

## Critères d’acceptation

- [ ] À mi-longueur entre les diamètres 30 et 50 mm, le diamètre calculé est 40 mm. À diamètres égaux, le résultat coïncide avec celui du cylindre.
- [ ] Deux motifs de même largeur réelle à des rayons différents occupent des angles différents. Inverser les extrémités inverse la pente.

## Tests et recette

- Comparer la largeur sur trois sections du cône et contrôler le Z généré avec un profil fictif capable de le suivre.
- Tester un rayon nul, une pente excessive et un profil sans suivi Z. Vérifier que la simulation ne rend pas exportable un mouvement incompatible.

## Point de vigilance

Un rayon local exact ne prouve ni la focalisation ni l’accessibilité des flancs. Séparer projection, vérification géométrique et capacités de la machine.

## Points d’entrée

`src/server/lib/ToolPath/XToBToolPath.js`, `src/app/ui/views/Cnc3DVisualizer/Env4Axis.jsx`, `src/app/ui/pages/cnc-main/modals/JobSetupView.tsx`, `src/app/ui/pages/laser-main/modals/JobSetupView.tsx`, `src/server/services/task-manager/workers/generateToolPath.ts`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
