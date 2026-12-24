# Revue d’une fiche Luban NG

L’objectif est de permettre à une autre personne de reproduire le résultat hors machine et de distinguer immédiatement les limites restantes.

## 1. Délimiter le changement

Lire la fiche dans le [catalogue](../tasks/README.md), ses dépendances et les points d’entrée de l’[architecture](../../ARCHITECTURE.md). Relever la révision de départ et le comportement observé. Si Luban Next couvre déjà une partie du besoin, conserver cette référence et décrire précisément l’écart traité.

Repérer les [contrats](contracts.json) dont les étiquettes recoupent celles de la fiche. Ajouter les domaines réellement touchés par le changement, même indirectement. Appliquer les vérifications pertinentes et motiver les exclusions. Une correction de traduction dans un écran CNC peut par exemple laisser le calcul des trajectoires entièrement inchangé.

## 2. Construire la preuve

- Reproduire le défaut sur la référence si possible. Pour une évolution, fixer d’abord le résultat attendu à partir d’un exemple calculable ou d’une donnée indépendante.
- Couvrir un cas nominal, une limite ou une erreur, puis la non-régression d’un projet existant. Réutiliser les données de référence de 00B lorsqu’elles existent.
- Déclarer avant comparaison les unités, la tolérance et la résolution de mesure. Pour le G-code, vérifier les mouvements et les états de l’outil en plus des différences textuelles.
- Utiliser des machines et des transports factices. Pour un parcours d’interface, conserver une capture ou un test ciblé et préciser la taille de fenêtre. Pour un calcul, garder les entrées minimales et les résultats numériques.
- Examiner les changements inattendus des fichiers de référence. Une nouvelle sortie ne devient une référence qu’après justification de l’écart.

## 3. Exécuter les vérifications

| Commande | Ce que le résultat établit |
| --- | --- |
| `bash scripts/verify.sh core` | Contrôle des fiches et tests de l’automatisation. |
| `bash scripts/verify.sh full` | Contrôles précédents, construction de la plateforme, tests npm et analyse du code. |

Ajouter les tests ciblés correspondant au comportement modifié. Un succès de la vérification courte ne couvre pas le fonctionnement de l’application. Relever les commandes exactes, leur résultat et tout prérequis manquant. Si un test échoue déjà sur la référence, reproduire cet échec séparément. Ne pas transformer une vérification non exécutée en succès.

## 4. Relire le changement

Examiner les différences par rapport à la révision de départ. Rechercher une modification involontaire d’un autre mode, une transformation appliquée deux fois, une valeur absente assimilée à zéro, un calcul périmé, une perte d’origine ou une commande envoyée depuis une prévisualisation.

Pour chaque anomalie, citer le chemin, le scénario, la conséquence et le test qui permettra d’établir la correction. Après correction, rejouer les cas concernés et mettre à jour le bilan. Consigner séparément les constats physiques éventuels selon la [grille de validation](../validation-machine.md). La revue logicielle ne déclenche aucun essai réel.

## 5. Rendre un bilan vérifiable

| Rubrique | Informations attendues |
| --- | --- |
| Périmètre | Identifiant de la fiche, révision, environnement, dépendances et domaines examinés |
| Critères | Pour chaque critère, attendu, observé, statut et preuve associée |
| Tests | Commandes, résultats, écarts par rapport à la référence et tests non exécutés |
| Revue | Anomalies avec conséquences, corrections vérifiées et réserves restantes |
| Matériel | Configuration concernée et observations explicitement attestées ou mention « à confirmer » |
| Conclusion | Décision logicielle motivée et limites, sans présumer une validation physique ni une publication |

Consulter le [guide de travail](../../README_AGENTFLOW_FR.md) pour l’enchaînement des étapes de l’automatisation.
