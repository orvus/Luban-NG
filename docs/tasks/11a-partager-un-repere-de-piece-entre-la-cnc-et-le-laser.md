# 11A — Partager un repère de pièce entre la CNC et le laser

**Statut** · todo

**Priorité** · P2

**Prérequis** · [01B](01b-calculer-les-courses-utiles-avec-quick-swap-et-les-renforts.md), [03B](03b-piloter-les-operations-independamment-des-calques.md)

**Domaines** · hybrid, data, machine, cnc, laser

## Résultat attendu

Graver et usiner une même pièce en conservant le dessin, les dimensions et une origine XY commune.

## Travail demandé

- Créer un document hybride contenant un brut, un dessin maître et des groupes d’opérations liés à une tête. Réutiliser les données de calques et les identifiants du projet.
- Définir les transformations entre dessin, pièce, fixation et machine. Séparer explicitement l’origine XY commune, la référence Z de la fraise et la mise au point du laser.
- Afficher la zone accessible à chaque tête et leur intersection dans le repère de la pièce. Montrer les opérations hors zone sans ajuster automatiquement l’échelle.

## Critères d’acceptation

- [ ] Un trou CNC et un repère laser définis au même point ont les mêmes coordonnées pièce, même si les coordonnées machine sont différentes.
- [ ] Les profils de tête et les références verticales restent indépendants après l’enregistrement puis la réouverture du projet.

## Tests et recette

- Créer un projet avec une origine en coin, puis au centre. Contrôler la transformation aller et retour de trois points non alignés pour chaque tête.
- Tester des zones utiles différentes avec les kits actifs et un motif proche du bord. Vérifier la tête concernée et l’absence de déplacement automatique.

## Point de vigilance

Une origine commune dans le dessin ne prouve pas l’alignement réel après changement de plateau ou de tête. Garder la validation physique distincte.

## Points d’entrée

`src/app/constants/coordinate.ts`, `src/app/flux/project/`, `src/app/flux/editor/`, `src/app/flux/laser/`, `src/app/flux/cnc/`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
