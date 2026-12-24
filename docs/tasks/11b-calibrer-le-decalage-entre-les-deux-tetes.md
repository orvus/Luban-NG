# 11B — Calibrer le décalage entre les deux têtes

**Statut** · todo

**Priorité** · P2

**Prérequis** · [11A](11a-partager-un-repere-de-piece-entre-la-cnc-et-le-laser.md)

**Domaines** · hybrid, machine, cnc, laser, ui

## Résultat attendu

Mesurer le décalage XY d’un montage et quantifier l’erreur restante avant de superposer gravure et fraisage.

## Travail demandé

- Préparer un motif de calibration avec plusieurs repères espacés et identifier le sens de conversion d’une tête vers l’autre. Autoriser la saisie manuelle des points relevés.
- Estimer la translation XY, afficher les écarts individuels et tester un point indépendant. Signaler une rotation, une erreur d’échelle ou une mesure incohérente sans les masquer par une simple moyenne.
- Associer la calibration à la machine, aux deux têtes, à la fixation, au plateau et aux accessoires. Conserver la date, la tolérance du projet et les mesures brutes.

## Critères d’acceptation

- [ ] Un jeu de points théoriques décalé de 1,2 mm en X et de −0,6 mm en Y retrouve la translation attendue dans le sens déclaré. La transformation inverse restitue les points d’origine.
- [ ] Une calibration hors tolérance ou associée à un montage modifié est à refaire. Elle ne s’applique jamais deux fois aux coordonnées exportées.

## Tests et recette

- Tester des points décalés uniformément et un point de contrôle non utilisé dans le calcul. Vérifier les résidus et la convention de signe.
- Simuler une pièce tournée, une mesure inversée et un changement de kit. Vérifier les causes de refus et la conservation du dernier étalonnage valide.

## Point de vigilance

Le décalage des têtes ne corrige pas un déplacement de la pièce. Exiger une vérification des repères après chaque remontage.

## Points d’entrée

`src/app/constants/coordinate.ts`, `src/app/flux/machine/`, `src/app/ui/widgets/ConnectionControl/`, `src/app/ui/widgets/LaserCameraAidBackground/`, `src/app/store/local-storage.js`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
