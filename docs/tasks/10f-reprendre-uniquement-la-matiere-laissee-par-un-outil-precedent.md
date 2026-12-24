# 10F — Reprendre uniquement la matière laissée par un outil précédent

**Statut** · todo

**Priorité** · P2

**Prérequis** · [07G](07g-lier-lebauche-et-la-finition-avec-une-surepaisseur.md), [08D](08d-comparer-la-matiere-restante-au-modele-cible.md), [10C](10c-generer-des-poches-avec-ilots-et-passes-concentriques.md)

**Domaines** · cnc, gcode, perf

## Résultat attendu

Utiliser une petite fraise pour finir les détails inaccessibles à la grosse sans réusiner tout le fond de poche.

## Travail demandé

- Récupérer l’état simulé à la fin de l’opération de référence et le comparer à la cible en préservant les surépaisseurs et attaches prévues.
- Isoler les régions accessibles au nouvel outil, ajouter le recouvrement voulu et calculer les entrées et les liaisons vérifiées.
- Rendre la reprise dépendante des opérations précédentes. Afficher la matière encore inaccessible et le gain estimé face à une finition intégrale.

## Critères d’acceptation

- [ ] Une petite fraise reprend les quatre angles résiduels d’une poche sans balayer inutilement le centre déjà à la cote.
- [ ] Si aucun surplus ne dépasse la tolérance, l’opération se termine sans produire un fichier vide. Modifier l’ébauche invalide la reprise.

## Tests et recette

- Comparer la pièce après reprise avec une finition complète et vérifier la surface résiduelle à résolution identique.
- Tester un outil de reprise trop gros, une attache conservée et un changement d’origine entre les deux étapes.

## Point de vigilance

Une simulation trop grossière peut masquer du surplus. Exiger une résolution compatible avec la tolérance et vérifier aussi les liaisons.

## Points d’entrée

`src/server/lib/cnc/solidSimulation/`, `src/server/lib/cnc/`, `src/app/toolpaths/ToolPathGroup.ts`, `src/server/services/task-manager/workers/generateToolPath.ts`, `src/app/ui/views/ToolPathConfigurations/cnc/CncParameters.jsx`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
