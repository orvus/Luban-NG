---
name: luban-debug
description: Reproduire et corriger un défaut de Luban NG dans un projet, un import, un parcours, l’interface ou une connexion CNC ou laser, sans piloter de machine.
---

# Isoler une régression

1. Lire les consignes applicables et la fiche repérée dans `docs/tasks/README.md`. Relever profil, tête, axes, origine, unité, opération et différence entre résultat attendu et observé.
2. Construire un exemple minimal sur une copie de travail. Réduire à un objet, une opération et quelques mouvements si possible. Pour une panne de connexion, rejouer les réponses sur un canal simulé, sans réseau ni port série.
3. Reproduire avant la modification. Capturer l’état fautif ou l’assertion qui échoue. Si la reproduction échoue, distinguer faits établis et hypothèses, puis tester la première hypothèse vérifiable.
4. Suivre la valeur à travers import, modèle, état de l’éditeur, tâche de calcul, fichier émis et aperçu. Déterminer la première divergence. Pour un résultat intermittent, opposer deux calculs terminés dans l’ordre inverse.
5. Ajouter le cas de régression dans `test/*.js`, corriger la cause et rejouer le cas initial et un cas voisin. Appliquer `luban-ui` pour les changements visibles et `luban-gcode` pour les trajectoires.

Conclure avec la cause démontrée, les étapes de reproduction, la correction, les preuves avant et après et les limites des vérifications. Conserver les données de l’utilisateur hors des exemples.
