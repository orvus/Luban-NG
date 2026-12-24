# 10J — Créer des opérations depuis les faces et arêtes STEP

**Statut** · todo

**Priorité** · P2

**Prérequis** · [07I](07i-percer-une-serie-de-trous-avec-debourrage.md), [10C](10c-generer-des-poches-avec-ilots-et-passes-concentriques.md), [10I](10i-importer-des-pieces-step-en-conservant-leurs-unites.md)

**Domaines** · import, cnc, ui

## Résultat attendu

Transformer les éléments utiles d’une pièce STEP en contours, poches et perçages éditables dans le même projet.

## Travail demandé

- Choisir la face d’appui et l’origine du brut. Projeter les boucles planes en séparant contours extérieurs, îlots et perçages potentiels.
- Proposer les profondeurs selon les faces adjacentes uniquement lorsque la géométrie le permet. Exiger la validation des opérations et des outils avant génération.
- Conserver les références CAO et repérer les sélections perdues lors d’une mise à jour. Signaler les détails hors d’atteinte depuis le montage choisi.

## Critères d’acceptation

- [ ] Une plaque comportant une poche, deux trous et un îlot produit des propositions distinctes et sélectionnables à l’échelle réelle.
- [ ] Un trou borgne et un trou traversant restent distingués lorsque la topologie le permet. Une face ambiguë demande une valeur ou un choix explicite.

## Tests et recette

- Comparer les diamètres, profondeurs et centres extraits d’une pièce tournée dans son assemblage aux cotes de la CAO.
- Réimporter une révision où une face a disparu et vérifier que les opérations concernées sont invalidées sans être rattachées à une autre face.

## Point de vigilance

Une courbe projetée peut masquer un obstacle situé au-dessus. Vérifier la direction d’accès et la géométrie avant de proposer une opération.

## Points d’entrée

`src/app/models/ThreeModel.ts`, `src/server/lib/MeshProcess/`, `src/app/models/ModelGroup2D.ts`, `src/app/toolpaths/ToolPathGroup.ts`, `src/server/services/task-manager/workers/generateToolPath.ts`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
