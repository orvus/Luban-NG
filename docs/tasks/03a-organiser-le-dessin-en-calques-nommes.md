# 03A — Organiser le dessin en calques nommés

**Statut** · review

**Priorité** · P1

**Prérequis** · [00B](00b-constituer-un-corpus-de-non-regression-sans-machine.md)

**Domaines** · ui, data, cnc, laser

## Résultat attendu

Structurer un dessin complexe sans confondre l’ordre d’affichage, la sélection des objets et l’ordre de fabrication.

## Travail demandé

- Ajouter des calques identifiés de manière stable, nommables, colorables, réordonnables et verrouillables. Réutiliser les objets existants sans dupliquer leur géométrie.
- Permettre de déplacer plusieurs objets entre calques, d’isoler un calque et de sélectionner son contenu depuis la liste ou la vue de travail.
- Séparer visibilité à l’écran et participation à la fabrication. Afficher explicitement les objets masqués encore utilisés et préserver le sens des projets historiques lors de la migration.

## Critères d’acceptation

- [ ] Un objet ne change ni d’échelle ni de position lorsqu’il passe d’un calque à l’autre. Le verrouillage empêche les transformations accidentelles.
- [ ] La réouverture restitue noms, couleurs, ordre, affectations et visibilité. Un ancien projet produit les mêmes opérations actives qu’avant conversion.

## Tests et recette

- Créer trois calques de gravure, perçage et contour, déplacer deux objets puis isoler un calque. Vérifier les identifiants avant et après sauvegarde.
- Ouvrir un projet historique avec objets masqués et parcours désactivés. Vérifier que la migration ne réactive aucun travail exclu.

## Point de vigilance

Le masquage d’un dessin pourrait être interprété comme une exclusion de fabrication. Montrer les deux états et la liste finale des objets usinés.

## Vérification de la branche

[Recette, captures et limites de la validation des calques](../validation-03a.md)

Les contrôles automatisés couvrent la géométrie, l’historique, les parcours actifs et l’aller-retour JSON. La recette complète dans l’application reste ouverte, notamment pour l’enregistrement puis la réouverture d’une archive.

## Points d’entrée

`src/app/models/ModelGroup2D.ts`, `src/app/models/SvgModel.ts`, `src/app/ui/widgets/CncLaserList/ObjectList/`, `src/app/lib/object-order.ts`, `src/app/flux/project/`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
