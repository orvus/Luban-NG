# 11C — Ordonner les étapes de fabrication hybride

**Statut** · todo

**Priorité** · P2

**Prérequis** · [03C](03c-rendre-lhistorique-et-les-commandes-annuler-et-retablir-fiables.md), [11A](11a-partager-un-repere-de-piece-entre-la-cnc-et-le-laser.md)

**Domaines** · hybrid, ui, data

## Résultat attendu

Préparer les opérations des deux têtes dans un seul projet tout en rendant les changements de montage explicites.

## Travail demandé

- Regrouper les opérations consécutives par tête et par montage. Ajouter des prérequis, des étapes manuelles et une indication des opérations qui libèrent la pièce ou effacent un repère.
- Proposer un ordre modifiable pour la gravure, les poches, les perçages et les découpes. Vérifier les dépendances lors d’un déplacement ou d’une désactivation.
- Afficher un aperçu superposé avec code couleur, légende et filtrage par tête, ainsi que l’état attendu de la pièce entre deux étapes.

## Critères d’acceptation

- [ ] L’utilisateur peut préparer une gravure suivie d’un usinage et l’ordre inverse. Les contraintes proviennent du projet et la liste indique chaque intervention manuelle.
- [ ] Une découpe libérant la pièce avant une étape dépendante ou un cycle entre opérations produit un diagnostic lié aux étapes concernées.

## Tests et recette

- Construire une séquence laser, CNC puis laser. Vérifier le nombre de groupes, les transitions et les références conservées.
- Désactiver une étape créant un repère indispensable puis annuler cette modification. Vérifier que l’ordre et la validité initiale sont restaurés.

## Point de vigilance

Une optimisation des changements de tête pourrait déplacer une découpe avant une gravure. Respecter les dépendances et demander validation de tout nouvel ordre.

## Points d’entrée

`src/app/toolpaths/ToolPathGroup.ts`, `src/app/ui/widgets/CncLaserList/ToolPathList/`, `src/app/ui/widgets/CncLaserTopRight/`, `src/app/flux/operation-history/`, `src/app/flux/project/`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
