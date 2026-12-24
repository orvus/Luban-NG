# 05G — Archiver les essais et réutiliser un résultat validé

**Statut** · todo

**Priorité** · P1

**Prérequis** · [05E](05e-etendre-les-eprouvettes-laser-et-les-grilles-de-reglages.md), [05F](05f-generer-des-eprouvettes-cnc-comparables.md)

**Domaines** · data, ui, cnc, laser

## Résultat attendu

Comparer les résultats d’un essai précédent et transformer la case retenue en réglage réutilisable sans ressaisie.

## Travail demandé

- Conserver localement date, machine, module, matière et lot, épaisseur mesurée, outil, réglages, plan des cases, notes, photos et mesures.
- Permettre la comparaison côte à côte, le marquage réussi ou à reprendre et la création d’une nouvelle version du réglage à partir de la case choisie.
- Exporter et réimporter bibliothèque et essais dans un format versionné avec pièces jointes facultatives, aperçu des conflits et bilan des entrées ignorées.

## Critères d’acceptation

- [ ] Sélectionner la même case après réouverture restitue ses paramètres exacts. La création d’un réglage conserve l’essai d’origine inchangé.
- [ ] Un aller-retour sur une bibliothèque vide conserve références, relations et mesures. Un second import identique ne crée aucun doublon.

## Tests et recette

- Enregistrer des essais CNC et laser, joindre une photo et créer deux révisions du même réglage. Vérifier les liens après export et import.
- Tester une photo absente, une même référence avec deux contenus et un fichier de version inconnue. Vérifier que la bibliothèque initiale reste intacte.

## Point de vigilance

Un profil personnel et sa provenance doivent rester distincts des recommandations constructeur. Importer les changements en une seule transaction après résolution des conflits.

## Points d’entrée

`src/app/ui/views/MaterialTestConfigurations/`, `src/app/ui/views/ProfileManagerForLaserCnc/`, `src/server/services/api/api-profile-definitions.js`, `src/app/flux/project/`, `test/`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
