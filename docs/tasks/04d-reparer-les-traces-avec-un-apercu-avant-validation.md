# 04D — Réparer les tracés avec un aperçu avant validation

**Statut** · todo

**Priorité** · P1

**Prérequis** · [04C](04c-diagnostiquer-les-defauts-des-contours.md)

**Domaines** · ui, import, laser, cnc

## Résultat attendu

Fermer les petits écarts et supprimer les répétitions en gardant la main sur les corrections proposées.

## Travail demandé

- Proposer par objet ou en lot la jonction d’extrémités, la suppression des doublons et fragments et la séparation aux intersections.
- Montrer les zones modifiées, les longueurs et les écarts avant et après correction. Conserver les objets verrouillés et regrouper les actions dans un seul niveau d’annulation.
- Relancer le diagnostic et invalider les parcours touchés à la validation.

## Critères d’acceptation

- [ ] Un interstice de 0,04 mm se ferme avec un seuil de 0,05 mm. Un interstice de 0,06 mm reste ouvert.
- [ ] Une seconde application ne remodifie pas les contours corrigés. Annuler restitue leur géométrie, leurs calques et leurs opérations.

## Tests et recette

- Réparer puis annuler un fichier avec doublons et microsegments et comparer les identifiants au projet initial.
- Présenter trois extrémités proches et un objet verrouillé. Vérifier le choix manuel et le respect du verrouillage.

## Point de vigilance

Une tolérance excessive peut combler une fente utile. Exiger une prévisualisation et laisser les jonctions ambiguës au choix de l’utilisateur.

## Points d’entrée

`src/app/ui/SVGEditor/`, `src/app/models/SVGActionsFactory.js`, `src/app/flux/operation-history/`, `src/shared/lib/SVGParser/Operations.js`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
