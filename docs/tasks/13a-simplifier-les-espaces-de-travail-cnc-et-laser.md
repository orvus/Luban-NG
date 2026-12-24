# 13A — Simplifier les espaces de travail CNC et laser

**Statut** · todo

**Priorité** · P2

**Prérequis** · [01A](01a-decrire-les-configurations-materielles-de-la-famille-a350.md), [03B](03b-piloter-les-operations-independamment-des-calques.md)

**Domaines** · ui, cnc, laser

## Résultat attendu

Accéder rapidement au dessin, aux opérations, à l’aperçu et à l’export avec une présentation cohérente entre les deux têtes.

## Travail demandé

- Organiser les actions par étape de préparation et conserver visibles le profil, la tête, le repère, les dimensions du brut et l’état des calculs.
- Proposer un affichage essentiel et un affichage expert. Montrer les valeurs avancées modifiées même lorsque leur panneau est replié, avec unité, origine et retour à la valeur de référence.
- Rassembler les actions dupliquées et préciser la cause des commandes indisponibles. Conserver l’accès aux autres machines et à l’impression 3D.

## Critères d’acceptation

- [ ] Passer du mode essentiel au mode expert ne modifie aucun paramètre ni le programme produit. Une valeur avancée non standard reste identifiable.
- [ ] Depuis chaque espace, l’utilisateur retrouve l’opération active, la nature du prochain calcul et la raison d’un éventuel blocage sans ouvrir la console.

## Tests et recette

- Préparer un motif laser et une poche CNC sur une fenêtre de 1 366 × 768 pixels puis avec un affichage agrandi. Vérifier l’accès à toutes les actions.
- Changer de mode d’affichage avec une profondeur modifiée et comparer les réglages sérialisés ainsi que les commandes générées.

## Point de vigilance

Une interface plus légère ne doit pas dissimuler une alerte machine ou un réglage actif. Garder les informations déterminantes dans la synthèse.

## Points d’entrée

`src/app/ui/layouts/ProjectLayout.jsx`, `src/app/ui/pages/cnc-main/`, `src/app/ui/pages/laser-main/`, `src/app/ui/views/ToolPathConfigurations/`, `src/app/ui/widgets/CncLaserOutput/`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
