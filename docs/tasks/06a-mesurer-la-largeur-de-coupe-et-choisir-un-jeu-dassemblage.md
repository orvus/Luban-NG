# 06A — Mesurer la largeur de coupe et choisir un jeu d’assemblage

**Statut** · todo

**Priorité** · P1

**Prérequis** · [04G](04g-combiner-les-formes-et-decaler-leurs-contours.md), [05G](05g-archiver-les-essais-et-reutiliser-un-resultat-valide.md)

**Domaines** · laser, ui, data

## Résultat attendu

Obtenir des pièces qui s’emboîtent avec le serrage voulu pour une matière, une épaisseur et un réglage du laser 10 W.

## Travail demandé

- Créer une éprouvette sans compensation avec découpe d’une pièce et de son ouverture puis un peigne d’emboîtement gradué. Saisir les mesures au pied à coulisse en X et Y.
- Calculer la largeur de coupe par demi-différence entre ouverture et pièce. Enregistrer les mesures, leur dispersion et les réglages associés.
- Appliquer la demi-largeur du trait du côté de la chute. Proposer un jeu total serré, glissant ou personnalisé d’après le peigne, en précisant quelle pièce reçoit l’ajustement. Afficher les cotes finales estimées.

## Critères d’acceptation

- [ ] Une ouverture de 20,16 mm et une pièce de 19,84 mm donnent un trait de 0,16 mm et un décalage de 0,08 mm par bord.
- [ ] Un tenon nominal de 10 mm avec un jeu total de 0,10 mm appliqué à la mortaise donne une ouverture visée de 10,10 mm. Un changement de réglage signale la calibration à revoir.

## Tests et recette

- Comparer avant et après compensation une ouverture et son tenon, un trou et un contour extérieur. Vérifier le sens du décalage sur chaque contour.
- Tester une différence négative, des mesures X et Y discordantes et la compensation de point déjà active. Empêcher la double correction.

## Point de vigilance

La largeur réelle du trait et le jeu mécanique sont deux effets distincts. Montrer chacune des corrections et préserver le dessin nominal.

## Points d’entrée

`src/app/ui/views/MaterialTestConfigurations/`, `src/app/ui/views/ToolPathConfigurations/laser/`, `src/shared/lib/clipper/`, `src/app/flux/laser/`, `test/`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
