# 13B — Détacher, redimensionner et mémoriser les panneaux

**Statut** · todo

**Priorité** · P2

**Prérequis** · [13A](13a-simplifier-les-espaces-de-travail-cnc-et-laser.md)

**Domaines** · ui, data, test

## Résultat attendu

Répartir la liste des opérations, les propriétés et l’aperçu sur un ou plusieurs écrans sans perdre la sélection.

## Travail demandé

- Étendre le redimensionnement déjà disponible dans les listes aux panneaux de propriétés, de contrôle et d’aperçu. Définir les tailles minimales et les zones d’ancrage.
- Permettre de détacher un panneau dans une fenêtre secondaire puis de le rattacher. Partager la sélection et les données du document avec une source unique pour les actions machine.
- Mémoriser les dispositions par espace de travail et proposer une remise à zéro. Rapatrier les fenêtres hors écran après déconnexion d’un moniteur.

## Critères d’acceptation

- [ ] Une modification depuis un panneau détaché apparaît immédiatement dans la fenêtre principale et crée une seule entrée d’historique.
- [ ] Le retour à un seul écran ne fait perdre aucun panneau. Fermer une fenêtre secondaire ne ferme ni le projet ni la connexion.

## Tests et recette

- Détacher les opérations, sélectionner une forme, modifier un paramètre puis rattacher le panneau. Vérifier la sélection et la valeur conservées.
- Relancer avec une résolution réduite et un moniteur absent. Vérifier la visibilité des fenêtres et la restauration de la disposition par défaut.

## Point de vigilance

Deux fenêtres peuvent déclencher deux fois la même action. Centraliser la commande et tester explicitement l’unicité des événements.

## Points d’entrée

`src/main.js`, `src/app/ui/layouts/Widget/`, `src/app/ui/widgets/CncLaserList/useListResize.ts`, `src/app/flux/widget/`, `src/app/store/local-storage.js`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
