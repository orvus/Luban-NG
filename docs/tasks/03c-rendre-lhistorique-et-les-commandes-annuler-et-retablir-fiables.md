# 03C — Rendre l’historique et les commandes Annuler et Rétablir fiables

**Statut** · review

**Priorité** · P1

**Prérequis** · [03A](03a-organiser-le-dessin-en-calques-nommes.md), [03B](03b-piloter-les-operations-independamment-des-calques.md)

**Domaines** · ui, data, test

## Résultat attendu

Revenir à un état connu après une modification complexe sans perdre les opérations ni conserver des parcours obsolètes.

## Travail demandé

- Étendre les opérations réversibles existantes aux calques, aux affectations et aux paramètres. Regrouper en une seule entrée les gestes continus, les éditions multiples et les importations.
- Afficher un historique nommé, la position courante et le dernier état enregistré. Définir la suppression de la branche de rétablissement après une nouvelle modification.
- Restaurer ensemble géométrie, ordre, visibilité, état actif et références. Invalider les résultats asynchrones produits pour une révision abandonnée.

## Critères d’acceptation

- [x] Un glissement continu ou une modification de dix objets s’annule en une action. Le rétablissement restaure les mêmes identifiants et réglages.
- [x] Après retour à l’état enregistré, l’indicateur de modification disparaît. Une nouvelle édition après annulation empêche de rétablir l’ancienne branche.

## Tests et recette

- Enchaîner création, déplacement, duplication, suppression et réactivation, puis tout annuler et tout rétablir. Comparer les états sérialisés aux deux extrémités.
- Terminer un calcul en retard après une annulation et vérifier qu’il ne remplace ni la sélection courante ni le parcours à jour.

## Point de vigilance

L’historique est propre au document. Il ne rejoue jamais une action machine, un transfert ou une commande de console.

[Recette logicielle et captures](../validation-03c-04b.md)

## Points d’entrée

`src/app/core/History.ts`, `src/app/core/CompoundOperation.ts`, `src/app/core/OperationHistory.ts`, `src/app/flux/operation-history/`, `src/app/config/menu/editMenu.ts`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
