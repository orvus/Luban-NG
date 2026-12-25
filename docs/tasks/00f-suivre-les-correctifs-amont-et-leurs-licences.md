# 00F — Suivre les correctifs amont et leurs licences

**Statut** · review

**Priorité** · P0

**Prérequis** · [00B](00b-constituer-un-corpus-de-non-regression-sans-machine.md)

**Domaines** · infra, docs

## Résultat attendu

Évaluer chaque apport des autres forks sur un exemple reproductible avant de l’intégrer.

## Travail demandé

- Tenir un registre des sources avec révision, licence, problème, test, décision et attribution. Commencer par Luban Next, Snapmaker, rmcc et TechJeeper.
- Comparer les correctifs Quick Swap, DXF, alpha, polices et reprise de zéro aux fiches 01B, 04B, 06H, 13F et 07B. Éviter les doublons et les changements sans rapport.
- Préparer pour chaque version distribuée son code source correspondant, ses instructions de construction et les notices des dépendances.

## Critères d’acceptation

- [x] Chaque changement importé est relié à un auteur, un commit et une preuve avant/après.
- [x] Le dossier de livraison distingue les dépendances disponibles en source des composants à examiner avant redistribution.

## Tests et recette

- Tracer un correctif déjà inclus puis un correctif incompatible avec le format courant et vérifier leur classement.
- Reconstituer la liste des composants depuis un clone propre et vérifier que les notices et les références sont accessibles.

## Point de vigilance

Une licence du dépôt ne suffit pas à caractériser les dépendances et ressources embarquées. Suspendre la redistribution du composant si son statut reste incertain.

## Recette et preuves

[Registre et preuves de comparaison](../registre-amont.md)

## Points d’entrée

`LICENSE`, `package.json`, `src/package.json`, `.gitmodules`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
