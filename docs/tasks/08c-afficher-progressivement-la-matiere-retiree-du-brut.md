# 08C — Afficher progressivement la matière retirée du brut

**Statut** · todo

**Priorité** · P1

**Prérequis** · [07G](07g-lier-lebauche-et-la-finition-avec-une-surepaisseur.md), [08B](08b-piloter-la-simulation-avec-lecture-pause-et-curseur.md)

**Domaines** · cnc, ui, test

## Résultat attendu

Observer la formation de la pièce à chaque passe et conserver le même brut entre les changements de fraise.

## Travail demandé

- Réutiliser le calcul de matière de Luban Next pour les fraises plates, sphériques et en V. Ancrer le brut sur ses dimensions et sa position réelles au lieu de le recadrer sur le parcours.
- Appliquer les mouvements de coupe par intervalles et mémoriser l’état aux frontières des opérations. Afficher une coupe transversale et la hauteur au point survolé.
- Séparer les modes rapides, broche arrêtée et coupe active. Montrer les traversées du brut et conserver l’épaisseur de référence.

## Critères d’acceptation

- [ ] À l’arrêt suivant l’ébauche, la surépaisseur existe encore. En fin de finition, elle est retirée dans la limite de résolution annoncée.
- [ ] Revenir à une opération puis rejouer donne le même état final. Un trajet hors du brut ne déplace jamais celui-ci.

## Tests et recette

- Comparer la profondeur d’une poche décentrée et le volume retiré avec la géométrie analytique, en bornant l’écart selon le pas de grille.
- Faire passer un déplacement rapide et un trajet broche arrêtée dans le brut. Aucun ne doit être compté comme une coupe normale.

## Point de vigilance

Une grille de hauteurs ne représente pas les contre-dépouilles. Signaler les formes hors modèle et conserver les résultats incomplets comme tels.

## Points d’entrée

`src/server/lib/cnc/solidSimulation/runSolidSimulation.ts`, `src/server/services/task-manager/workers/generateSolidSimulation.ts`, `src/app/lib/renderer/SolidSimRenderer.js`, `src/server/lib/cnc/solidSimulation/`, `test/solidSimulation.js`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
