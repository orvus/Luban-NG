# 04H — Optimiser l’imbrication sur une plaque

**Statut** · todo

**Priorité** · P1

**Prérequis** · [04D](04d-reparer-les-traces-avec-un-apercu-avant-validation.md), [03B](03b-piloter-les-operations-independamment-des-calques.md)

**Domaines** · ui, perf, cnc, laser

## Résultat attendu

Réduire les chutes en plaçant les pièces selon leurs contours réels et les contraintes de fabrication.

## Travail demandé

- Définir quantités, marges de bord, distance minimale entre pièces, rotations permises, sens du fil, obstacles et objets fixes. Garder solidaires les trous et gravures d’une pièce.
- Comparer plusieurs placements de polygones dans une tâche annulable. Autoriser sur demande le placement dans un évidement suffisamment grand.
- Afficher taux d’utilisation, pertes, pièces non placées et cause probable. Accepter des ajustements manuels avec vérification des distances.

## Critères d’acceptation

- [ ] Aucun contour de production ne franchit la limite utilisable ni une exclusion. Les marges intègrent l’encombrement de l’outil fourni par l’opération.
- [ ] Sur le jeu de pièces en L de référence, l’imbrication par contours place davantage de pièces qu’un rangement par rectangles. Un même réglage reproductible donne le même résultat.

## Tests et recette

- Imbriquer des formes en L avec des quantités et des rotations différentes puis mesurer les écarts minimaux.
- Tester une pièce trop grande, une plaque ajourée et un objet fixe. Annuler pendant la recherche et comparer le projet au point de départ.

## Point de vigilance

Le meilleur placement géométrique peut être irréalisable mécaniquement. Respecter les zones interdites et désactiver par défaut la réutilisation des évidements.

## Points d’entrée

`src/app/workers/`, `src/app/models/ModelGroup2D.ts`, `src/shared/lib/clipper/`, `src/app/ui/pages/CncLaserShared/`, `src/app/flux/operation-history/`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
