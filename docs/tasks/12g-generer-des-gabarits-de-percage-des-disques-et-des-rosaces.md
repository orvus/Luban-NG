# 12G — Générer des gabarits de perçage, des disques et des rosaces

**Statut** · todo

**Priorité** · P2

**Prérequis** · [12A](12a-creer-une-bibliotheque-de-generateurs-parametriques.md), [04F](04f-editer-les-noeuds-mesurer-et-positionner-les-motifs.md)

**Domaines** · ui, cnc, laser

## Résultat attendu

Positionner rapidement une série de trous, des graduations ou des motifs régulièrement répartis autour d’un axe ou sur une grille.

## Travail demandé

- Saisir centre, rayons, diamètre de trou, entraxes, angle de départ, étendue et nombre de répétitions. Distinguer une couronne fermée d’un secteur dont les deux extrémités sont incluses.
- Ajouter disque extérieur, alésage central, graduations et repères numérotés facultatifs. Orienter les motifs de façon fixe, radiale ou tangentielle.
- Détecter les chevauchements, les distances insuffisantes au bord et les perçages impossibles avec l’outil choisi. Proposer les tracés de construction en guides.

## Critères d’acceptation

- [ ] Sur un cercle de diamètre 40 mm, huit centres sont espacés de 45° et le premier point n’est pas dupliqué à 360°. Un secteur de 90° avec quatre centres inclusifs donne un pas de 30°.
- [ ] Modifier l’alésage central conserve le centre de référence et les positions de la couronne. Les graduations sont affectées indépendamment des perçages.

## Tests et recette

- Comparer les coordonnées d’une couronne de huit trous et d’une grille décentrée avant et après rotation du gabarit.
- Tester une répétition unique, des trous jointifs, une couronne hors disque et un diamètre de fraise supérieur au trou.

## Point de vigilance

Un décalage d’origine ou une répétition du premier perçage fausse le gabarit. Contrôler les positions uniques et afficher les cotes par rapport au centre choisi.

## Points d’entrée

`src/app/ui/SVGEditor/SVGShapeLibrary/`, `src/app/models/SvgModel.ts`, `src/shared/lib/SVGParser/`, `src/app/toolpaths/ToolPathGroup.ts`, `test/`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
