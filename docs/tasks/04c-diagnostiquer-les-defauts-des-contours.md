# 04C — Diagnostiquer les défauts des contours

**Statut** · todo

**Priorité** · P1

**Prérequis** · [04A](04a-importer-les-svg-a-leurs-dimensions-reelles.md), [04B](04b-respecter-les-unites-et-les-calques-des-fichiers-dxf.md)

**Domaines** · import, ui, cnc, laser

## Résultat attendu

Repérer les zones qui provoqueraient une double découpe, une poche ouverte ou une forme ambiguë.

## Travail demandé

- Indexer les segments après transformation et détecter doublons inversés, superpositions partielles, microsegments, extrémités ouvertes, croisements et auto-intersections.
- Afficher un décompte par type et par calque, une tolérance en mm et un zoom sur chaque défaut. Tenir compte de la nature de l’opération.

## Critères d’acceptation

- [ ] Sur un dessin de contrôle, chaque défaut connu est localisé une seule fois et renvoie à ses objets sources.
- [ ] Un trait de gravure volontairement ouvert reste autorisé. Une poche ouverte doit être corrigée ou réaffectée avant génération.

## Tests et recette

- Tester un segment inversé, deux segments qui se chevauchent sur 3 mm et un contour en huit.
- Vérifier deux extrémités de part et d’autre de la tolérance et deux traits identiques placés dans des opérations distinctes.

## Point de vigilance

Les passes voulues ne doivent jamais être supprimées par ce diagnostic en lecture seule.

## Points d’entrée

`src/shared/lib/SVGParser/`, `src/app/models/ModelGroup2D.ts`, `src/app/ui/SVGEditor/`, `src/app/toolpaths/ToolPathGroup.ts`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
