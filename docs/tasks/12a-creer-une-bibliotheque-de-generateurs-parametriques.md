# 12A — Créer une bibliothèque de générateurs paramétriques

**Statut** · todo

**Priorité** · P2

**Prérequis** · [03A](03a-organiser-le-dessin-en-calques-nommes.md), [03B](03b-piloter-les-operations-independamment-des-calques.md), [04A](04a-importer-les-svg-a-leurs-dimensions-reelles.md), [05A](05a-centraliser-les-matieres-et-les-epaisseurs-mesurees.md)

**Domaines** · ui, data, cnc, laser

## Résultat attendu

Insérer un objet configurable dans un projet CNC ou laser et pouvoir le modifier après sauvegarde.

## Travail demandé

- Définir un format versionné pour les paramètres, unités, contraintes, géométries, calques proposés, points d’ancrage et identifiants des pièces.
- Prévisualiser chaque modification en mm puis appliquer en une seule action annulable. Permettre l’enregistrement de modèles personnels, la duplication et la conversion en tracés ordinaires.
- Conserver les dimensions nominales et laisser les opérations appliquer les compensations. Signaler les modifications manuelles qui seraient écrasées par une régénération.

## Critères d’acceptation

- [ ] Un rectangle paramétrique de référence conserve après réouverture ses valeurs, son ancrage et les opérations associées. Changer sa largeur actualise les parcours concernés.
- [ ] Une copie convertie en tracés reste éditable sans générateur. Une version inconnue affiche sa dernière géométrie valide en lecture seule.

## Tests et recette

- Créer, dupliquer, redimensionner, déplacer, sauvegarder puis rouvrir le modèle de référence. Comparer les cotes et l’ordre des opérations.
- Annuler une régénération, fournir une dimension négative et tester un modèle de version future sans perte du dessin enregistré.

## Point de vigilance

Une régénération peut déplacer des détails ou casser leur affectation. Conserver des identifiants stables et prévisualiser les changements de pièces.

## Points d’entrée

`src/app/ui/SVGEditor/SVGShapeLibrary/`, `src/app/models/SvgModel.ts`, `src/app/flux/project/`, `src/app/flux/operation-history/`, `src/shared/lib/SVGParser/`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
