# 04A — Importer les SVG à leurs dimensions réelles

**Statut** · review

**Priorité** · P1

**Prérequis** · [00B](00b-constituer-un-corpus-de-non-regression-sans-machine.md), [03A](03a-organiser-le-dessin-en-calques-nommes.md)

**Domaines** · import, laser, cnc, ui

## Résultat attendu

Retrouver dans les deux ateliers les dimensions du dessin d’origine, y compris pour un fichier Inkscape avec groupes imbriqués.

## Travail demandé

- Normaliser les unités physiques, les pixels CSS à 96 par pouce, le viewBox, les proportions et les transformations imbriquées en millimètres.
- Afficher avant import la taille, l’origine, les calques, les éléments masqués et les références ignorées. Permettre une correction par cote connue et le choix d’un point d’ancrage.
- Conserver les identifiants source, styles, couleurs et groupes pour les traitements suivants.

## Critères d’acceptation

- [x] Un segment de 96 pixels CSS sans autre transformation mesure 25,4 mm à 0,01 mm près. Une page de 100 mm reste à cette taille après réouverture.
- [x] Les dimensions ambiguës ou hors zone déclenchent un choix explicite sans réduction automatique.

## Tests et recette

- Comparer un dessin en mm à ses équivalents en pouces et en pixels avec un viewBox décalé, une rotation et une symétrie.
- Importer un SVG sans taille, un groupe masqué et une référence absente. Contrôler le bilan puis annuler sans modifier le projet.

## Point de vigilance

Éviter les doubles conversions entre le parseur, l’éditeur et la génération de parcours en fixant un seul point de conversion.

## Vérification de la branche

[Recette, captures et limites des contrôles 04A et 03E](../validation-04a-03e.md)

Les essais ciblés et les composants isolés sous Electron ont été vérifiés. La réouverture des archives et la comparaison finale des exports dans l’application complète restent à contrôler.

## Points d’entrée

`src/shared/lib/SVGParser/`, `src/app/models/SvgModel.ts`, `src/app/ui/SVGEditor/`, `test/svgParser.js`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
