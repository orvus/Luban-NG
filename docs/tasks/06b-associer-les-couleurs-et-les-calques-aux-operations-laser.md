# 06B — Associer les couleurs et les calques aux opérations laser

**Statut** · todo

**Priorité** · P1

**Prérequis** · [03A](03a-organiser-le-dessin-en-calques-nommes.md), [03B](03b-piloter-les-operations-independamment-des-calques.md), [04A](04a-importer-les-svg-a-leurs-dimensions-reelles.md), [05C](05c-associer-les-reglages-a-la-machine-au-materiau-et-a-loutil.md)

**Domaines** · laser, import, ui

## Résultat attendu

Transformer un SVG multicolore en une série d’opérations réutilisable en contrôlant ce que chaque couleur produira.

## Travail demandé

- Étendre le découpage par couleur existant avec des règles par nom de calque, contour et remplissage. Distinguer gravure, marquage, découpe, guide et exclusion.
- Afficher les conflits, couleurs sans règle et objets affectés avant validation. Sauvegarder les correspondances par projet ou modèle de travail.
- Permettre une exception par objet et la sélection du profil et de la priorité pour chaque règle.

## Critères d’acceptation

- [ ] Un SVG de trois couleurs crée les opérations prévues, avec un bilan des objets par opération. Un contour et un fond de même couleur ne génèrent pas deux coupes involontaires.
- [ ] Un calque guide reste visible à l’édition et absent du G-code. Un nouvel import peut reprendre les règles sans modifier le premier dessin.

## Tests et recette

- Importer des couleurs CSS équivalentes, des styles hérités et un calque masqué. Comparer le résultat à une affectation manuelle.
- Tester une couleur inconnue, un remplissage transparent et deux règles concurrentes. Vérifier le retour au mode objet unique.

## Point de vigilance

Une couleur ne suffit pas à autoriser une découpe. Exiger une affectation explicite pour les éléments ambigus.

## Points d’entrée

`src/app/ui/pages/laser-main/svgImportPopup.jsx`, `src/shared/lib/SVGParser/svgPaint.js`, `src/app/ui/views/ToolPathConfigurations/laser/`, `src/app/flux/laser/`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
