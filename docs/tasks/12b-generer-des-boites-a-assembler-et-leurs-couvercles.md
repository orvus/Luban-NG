# 12B — Générer des boîtes à assembler et leurs couvercles

**Statut** · todo

**Priorité** · P2

**Prérequis** · [12A](12a-creer-une-bibliotheque-de-generateurs-parametriques.md), [06A](06a-mesurer-la-largeur-de-coupe-et-choisir-un-jeu-dassemblage.md), [04I](04i-repartir-automatiquement-les-pieces-sur-plusieurs-plaques.md)

**Domaines** · ui, laser, cnc

## Résultat attendu

Obtenir les faces à découper à partir du volume utile de la boîte, de l’épaisseur réelle et du jeu souhaité.

## Travail demandé

- Saisir dimensions intérieures ou extérieures, épaisseur mesurée, fond, couvercle ouvert, posé ou coulissant, assemblages droits ou à entures et pas des dents.
- Calculer simultanément les deux chants de chaque assemblage, équilibrer les dents et vérifier les dégagements. Afficher les faces à plat et les arêtes correspondantes dans une vue assemblée.
- Reporter le choix du jeu dans les opérations, ajouter des repères facultatifs sur un calque de gravure et proposer l’imbrication selon le sens du fil.

## Critères d’acceptation

- [ ] Une boîte ouverte produit quatre côtés et un fond. Un couvercle amovible ajoute une sixième pièce. Les dents de deux chants en vis-à-vis sont complémentaires.
- [ ] Une modification de l’épaisseur conserve les dimensions choisies comme référence. Le récapitulatif distingue cote nominale, ajustement et largeur de coupe.

## Tests et recette

- Générer une boîte à volume intérieur fixé pour deux épaisseurs de plaque. Vérifier dimensions assemblées, nombre de faces et emboîtements.
- Essayer un pas supérieur à la longueur d’un chant, un volume intérieur impossible et une boîte qui exige plusieurs plaques. Contrôler les erreurs et le décompte.

## Point de vigilance

Un même jeu appliqué intégralement aux deux chants double la correction. Désigner le côté ajusté et vérifier chaque paire avant export.

## Points d’entrée

`src/app/ui/SVGEditor/SVGShapeLibrary/`, `src/shared/lib/clipper/`, `src/app/models/ModelGroup2D.ts`, `src/app/toolpaths/ToolPathGroup.ts`, `test/`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
