# 01E — Reproduire et corriger la surallocation de l’aperçu CNC signalée dans la PR nº 5

**Statut** · review

**Priorité** · P0

**Prérequis** · [00B](00b-constituer-un-corpus-de-non-regression-sans-machine.md), [01A](01a-decrire-les-configurations-materielles-de-la-famille-a350.md)

**Domaines** · cnc, rotary, import, perf, test

## Résultat attendu

Éviter qu’un petit SVG sature la mémoire de l’aperçu lorsque ses unités internes diffèrent de ses dimensions physiques.

## Travail demandé

- Examiner la proposition [JPaulMora/Luban-Next nº 5](https://github.com/JPaulMora/Luban-Next/pull/5) et noter son état et sa révision. Reproduire sur la base retenue avec un SVG de 100 × 80,634 mm et une viewBox de 1 136 × 916 unités.
- Mesurer avant allocation les dimensions de grille calculées par le générateur d’aperçu vectoriel. Comparer à un dessin physiquement identique exprimé à une autre échelle interne.
- Corriger le facteur appliqué aux coordonnées de l’aperçu si le défaut subsiste. Prévoir un diagnostic borné pour une grille incohérente sans modifier les parcours ni la résolution demandée.

## Critères d’acceptation

- [x] Les deux SVG produisent les mêmes dimensions physiques à une cellule près et des grilles comparables à pas égal. L’aperçu à plat du cas fourni reste sous un million de points au pas de 0,1 mm.
- [x] Les trajectoires et les commandes utiles du G-code sont inchangées avant et après correction. La fiche de recette distingue les résultats locaux des chiffres annoncés par la PR.

## Tests et recette

- Comparer les deux dessins à 0° et 90°, à plat puis en mode rotatif simulé, en vérifiant bornes, nombre de points et profil de mémoire.
- Tester une viewBox absente, décalée et dégénérée. Intercepter la grille excessive avant son allocation dans le test de reproduction.

## Point de vigilance

Le correctif vise la grille d’aperçu. Vérifier qu’une conversion déjà effectuée à l’import ne soit pas appliquée une seconde fois.

## Vérification de la branche

[Mesures de grille, mémoire et comparaison des commandes CNC](../validation-01e.md)

## Points d’entrée

`src/server/lib/ToolPathGenerator/CncToolPathGenerator.js`, `src/server/services/task-manager/workers/generateViewPath.js`, `src/shared/lib/SVGParser/`, `test/`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
