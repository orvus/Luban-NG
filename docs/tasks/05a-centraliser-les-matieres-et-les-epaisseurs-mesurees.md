# 05A — Centraliser les matières et les épaisseurs mesurées

**Statut** · review

**Priorité** · P1

**Prérequis** · [00B](00b-constituer-un-corpus-de-non-regression-sans-machine.md), [01A](01a-decrire-les-configurations-materielles-de-la-famille-a350.md)

**Domaines** · data, ui, laser, cnc

## Résultat attendu

Retrouver un matériau dans les ateliers CNC et laser et distinguer deux lots portant la même désignation commerciale.

## Travail demandé

- Créer une fiche locale avec famille, nom, fournisseur, référence du lot, épaisseur nominale et mesurée, sens du fil, notes et photo facultative.
- Associer par identifiants stables les machines, modules compatibles et opérations connues. Distinguer une compatibilité déclarée, inconnue ou exclue.
- Permettre recherche, filtrage, favoris, duplication et archivage. Migrer les matériaux existants sans écraser les profils livrés.

## Critères d’acceptation

- [x] Un contreplaqué annoncé à 3 mm et mesuré à 2,85 mm conserve les deux valeurs. L’atelier affiche celle utilisée pour le calcul.
- [x] Un projet conserve le nom et les dimensions de son lot après archivage de la fiche. Une exclusion explicite empêche de proposer une opération incompatible.

## Tests et recette

- Créer deux lots de même nom, les sélectionner dans les deux ateliers, enregistrer et rouvrir le projet.
- Migrer une bibliothèque avec épaisseurs manquantes puis relancer la migration sans doublon. Rejeter une épaisseur nulle ou négative.

## Point de vigilance

Un essai enregistré ne suffit pas à établir qu’un matériau convient au laser. Conserver la provenance des informations et les restrictions du profil.

[Recette, captures et limites de la bibliothèque](../validation-05a.md)

## Points d’entrée

`src/app/ui/views/ProfileManagerForLaserCnc/`, `src/app/ui/views/LaserPresentManager/`, `src/app/ui/views/CncToolManager/`, `src/app/flux/project/`, `src/server/services/api/api-profile-definitions.js`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
