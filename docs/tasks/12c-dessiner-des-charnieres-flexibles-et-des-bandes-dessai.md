# 12C — Dessiner des charnières flexibles et des bandes d’essai

**Statut** · todo

**Priorité** · P2

**Prérequis** · [12A](12a-creer-une-bibliotheque-de-generateurs-parametriques.md), [06A](06a-mesurer-la-largeur-de-coupe-et-choisir-un-jeu-dassemblage.md)

**Domaines** · laser, ui, test

## Résultat attendu

Créer une zone pliable dans une plaque et comparer plusieurs motifs sur une chute du même lot.

## Travail demandé

- Définir largeur et longueur de la zone, orientation, rangées, fentes alternées, pas, ponts et marges aux extrémités. Proposer le placement sur une face de boîte ou une pièce libre.
- Montrer la matière restante après prise en compte du trait mesuré. Alerter sur les ponts trop fins, les fentes réunies ou les découpes hors zone.
- Produire des bandes témoins avec variantes repérées et enregistrer les résultats de pliage de chaque essai.

## Critères d’acceptation

- [ ] Une charnière placée dans un rectangle reste dans sa zone utile et conserve les ponts définis aux bords. La largeur résiduelle est recalculée après changement de réglage.
- [ ] Trois pas demandés dans le mode essai génèrent trois bandes distinctes reliées à leurs paramètres.

## Tests et recette

- Comparer les rangées paires et impaires, tourner la bande de 90° et vérifier les marges et la direction du fil.
- Tester une bande trop courte et une largeur de trait supérieure au pont prévu. Confirmer le diagnostic avant export.

## Point de vigilance

La souplesse dépend du matériau, du fil et du lot. Ne pas garantir de rayon de courbure sur le seul dessin et proposer une éprouvette.

## Points d’entrée

`src/app/ui/SVGEditor/SVGShapeLibrary/`, `src/shared/lib/SVGParser/`, `src/app/models/SvgModel.ts`, `src/app/ui/views/MaterialTestConfigurations/`, `test/`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
