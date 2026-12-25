# 03B — Piloter les opérations indépendamment des calques

**Statut** · review

**Priorité** · P1

**Prérequis** · [03A](03a-organiser-le-dessin-en-calques-nommes.md)

**Domaines** · ui, data, cnc, laser

## Résultat attendu

Associer plusieurs traitements à une même géométrie et en modifier l’ordre sans recréer le dessin.

## Travail demandé

- Définir une opération avec identifiant, nom, type, références aux objets ou calques, paramètres, ordre, état actif et dépendances éventuelles. Préciser si l’affectation à un calque suit son contenu ou une sélection figée.
- Autoriser l’édition, la duplication avec paramètres indépendants, la désactivation, la suppression et le réordonnancement par glisser-déposer ou clavier.
- Mettre en évidence les opérations vides, les références supprimées et les ordres incompatibles. Invalider uniquement les calculs concernés et leurs dépendances.

## Critères d’acceptation

- [x] Deux opérations sur le même contour partagent le dessin et gardent leurs propres paramètres. Modifier une copie ne change pas l’original.
- [x] Le fichier généré suit l’ordre affiché des seules opérations actives. Une étape requise mais désactivée produit une explication avant génération.

## Tests et recette

- Dupliquer une opération d’ébauche, modifier sa profondeur, la renommer en finition puis inverser l’ordre. Vérifier les paramètres et le contrôle de dépendance.
- Désactiver une opération laser, déplacer son calque et rouvrir le projet. Vérifier qu’aucune commande de cette opération ne figure dans l’export.

## Point de vigilance

Une opération désactivée ne doit pas survivre dans un ancien parcours en cache. Associer chaque calcul à la révision des objets et des paramètres.

## Vérification de la branche

[Recette des opérations, captures et limites](../validation-03b.md)

Les contrôles ciblés couvrent la duplication, le tri, les dépendances, l’historique et les exports locaux CNC et laser après restauration des données du projet. L’ouverture d’une archive dans l’application complète reste à vérifier.

## Points d’entrée

`src/app/toolpaths/ToolPath.ts`, `src/app/toolpaths/ToolPathGroup.ts`, `src/app/ui/widgets/CncLaserList/ToolPathList/`, `src/app/flux/editor/actions-process.ts`, `src/app/flux/project/`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
