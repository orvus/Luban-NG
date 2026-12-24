# 00G — Automatiser les captures et la recette visuelle de l’éditeur

**Statut** · todo

**Priorité** · P0

**Prérequis** · [00B](00b-constituer-un-corpus-de-non-regression-sans-machine.md)

**Domaines** · ui, infra, test

## Résultat attendu

Fournir au relecteur des preuves comparables pour chaque changement d’interface CNC, laser et rotative.

## Travail demandé

- Démarrer Electron sur un profil temporaire et un transport factice. Fixer la langue, le jeu de données et la taille de fenêtre.
- Capturer les vues avant et après, les erreurs et la restauration de session. Définir les zones dynamiques et les seuils de comparaison.

## Critères d’acceptation

- [ ] Le rapport relie chaque image au scénario et à la révision. Les images montrent l’interface réellement exécutée.
- [ ] Un débordement de texte français, un contrôle masqué ou une alerte devenue invisible sont détectables sur petite fenêtre.

## Tests et recette

- Rejouer un parcours laser et un changement de fraise simulé aux deux tailles de fenêtre.
- Provoquer une erreur de chargement dans le profil temporaire et conserver la capture du problème sans données personnelles.

## Point de vigilance

Une différence visuelle doit pouvoir être examinée. Interdire la mise à jour silencieuse de la référence et distinguer rendu logiciel et rendu natif.

## Points d’entrée

`src/app/ui/pages/`, `src/app/ui/widgets/`, `test/`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
