# 11E — Guider le changement de tête et la reprise du projet

**Statut** · todo

**Priorité** · P2

**Prérequis** · [01D](01d-controler-le-repere-de-travail-et-les-deplacements-manuels.md), [11D](11d-exporter-des-fichiers-separes-et-une-fiche-de-montage.md)

**Domaines** · hybrid, machine, ui, test

## Résultat attendu

Retrouver les repères d’une pièce après une interruption ou le remplacement du plateau avant de commencer l’étape suivante.

## Travail demandé

- Afficher l’étape terminée, la prochaine tête, les repères à retrouver et les contrôles physiques propres au montage. Autoriser la reprise de préparation sans lancer la machine.
- Comparer des points de contrôle relevés sur la pièce à leur position attendue. Si la pièce a bougé, demander un nouveau repérage et invalider les contrôles concernés.
- Enregistrer la progression et les mesures par étape, séparément des confirmations de départ. Après reconnexion, revérifier tête, origine, référence verticale et fichier.

## Critères d’acceptation

- [ ] Une étape ne démarre pas automatiquement après la précédente, après ouverture du projet ou après reconnexion. La tête et le repère attendus sont visibles.
- [ ] Une erreur de position supérieure à la tolérance bloque la poursuite avec l’ancien repère et indique les points à reprendre.

## Tests et recette

- Sur machine simulée, interrompre un projet entre gravure et fraisage puis le rouvrir. Vérifier la progression restaurée et l’absence de commande envoyée.
- Déplacer virtuellement la pièce, conserver une ancienne calibration et présenter une tête incorrecte. Vérifier les diagnostics séparés avant toute nouvelle validation.

## Point de vigilance

Une interruption en cours d’usinage laisse un état de matière incertain. Ne jamais déduire une reprise à la ligne suivante d’après la seule dernière commande transmise.

## Points d’entrée

`src/app/ui/widgets/ConnectionFileTransfer/`, `src/app/ui/widgets/ConnectionControl/`, `src/app/ui/widgets/JobStatusWidget/`, `src/app/flux/project/`, `src/app/flux/workspace/`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
