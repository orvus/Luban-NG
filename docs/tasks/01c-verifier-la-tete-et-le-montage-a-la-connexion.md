# 01C — Vérifier la tête et le montage à la connexion

**Statut** · review

**Priorité** · P0

**Prérequis** · [01A](01a-decrire-les-configurations-materielles-de-la-famille-a350.md), [01B](01b-calculer-les-courses-utiles-avec-quick-swap-et-les-renforts.md)

**Domaines** · machine, ui, test

## Résultat attendu

Éviter qu’un projet prévu pour le laser 10 W ou la broche 200 W parte vers une tête différente après une reconnexion.

## Travail demandé

- Lire les informations déjà disponibles par liaison série et Wi-Fi. Distinguer machine, firmware, tête et accessoires effectivement signalés des options déclarées à la main.
- Présenter les différences entre le profil enregistré et le montage courant, avec une action pour corriger le profil et régénérer les données affectées.
- Invalider la confirmation du montage après perte de connexion, changement de tête ou changement de profil. Conserver l’édition hors ligne.

## Critères d’acceptation

- [x] Les incompatibilités avérées empêchent le départ et indiquent les deux valeurs en conflit. Un accessoire non détectable reste à vérifier manuellement.
- [x] Une reconnexion à une autre machine ne reprend aucune tâche et ne réutilise aucune confirmation antérieure.

## Tests et recette

- Simuler une réponse série CNC 200 W puis une réponse Wi-Fi laser 10 W pour le même document. Vérifier le refus de lancement sans émission de commande de travail.
- Simuler un firmware inconnu, une réponse partielle et une réponse tardive de l’ancienne connexion. Vérifier l’état présenté après chaque événement.

## Point de vigilance

Une absence de réponse ne prouve pas l’absence du module. Conserver la provenance des informations et rattacher chaque réponse à la bonne connexion.

## Points d’entrée

`src/app/flux/machine/`, `src/app/flux/workspace/`, `src/server/services/machine/ConnectionManager.ts`, `src/server/services/machine/channels/`, `src/app/ui/widgets/Connection/`

[Résultats et limites de validation](../validation-01c-02b.md) · [Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
