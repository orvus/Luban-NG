# 00E — Exécuter les contrôles applicatifs sur les contributions

**Statut** · todo

**Priorité** · P0

**Prérequis** · [00B](00b-constituer-un-corpus-de-non-regression-sans-machine.md)

**Domaines** · infra, test

## Résultat attendu

Compléter les contrôles des fiches et des routines par une vérification reproductible du logiciel Electron.

## Travail demandé

- Adapter la CI à l’environnement retenu en 00A. Lancer les tests Tape, la compilation et les contrôles de style sur un clone propre.
- Conserver les journaux et mesures de temps. Séparer les contrôles rapides, la suite complète et le packaging sur demande.

## Critères d’acceptation

- [ ] Une contribution externe déclenche les contrôles applicatifs sans accès aux secrets de publication ni aux machines.
- [ ] Un échec de compilation ou de test apparaît dans le résumé avec la commande, la version et le premier défaut.

## Tests et recette

- Introduire temporairement une assertion fausse dans une copie de travail et constater le statut en échec.
- Contrôler la matrice sur des contributions sans jeton d’écriture et sans cache.

## Point de vigilance

Éviter l’exécution privilégiée de code tiers et les publications de test involontaires. Conserver une voie de vérification locale.

## Points d’entrée

`.github/workflows/`, `test/`, `package.json`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
