# 07A — Exporter un fichier CNC par étape et par fraise

**Statut** · todo

**Priorité** · P1

**Prérequis** · [02B](02b-verifier-les-courses-et-la-profondeur-sur-chaque-mouvement.md), [03B](03b-piloter-les-operations-independamment-des-calques.md), [05B](05b-constituer-une-bibliotheque-de-fraises-et-de-porte-outils.md)

**Domaines** · cnc, gcode, test

## Résultat attendu

Passer de l’ébauche à la finition sans imposer au contrôleur les pauses et le recalage Z du changement d’outil intégré à Luban Next.

## Travail demandé

- Découper le plan validé aux changements d’outil ou de montage. Ne fusionner que les opérations consécutives compatibles.
- Produire des fichiers .cnc autonomes numérotés avec leurs propres en-têtes, retraits, arrêt de broche et contrôles. Écarter la séquence de changement intégrée dans ce mode.
- Joindre une fiche indiquant outil, ordre, repère, emprise et durée de chaque étape. Publier le lot local seulement si chaque fichier est valide.

## Critères d’acceptation

- [ ] La suite A, A, B, A produit trois fichiers dans cet ordre. Chaque opération active figure une seule fois.
- [ ] Chaque fichier relu seul restitue son parcours. Aucune pause M600 ni remise à zéro G92 liée au changement de fraise ne subsiste.

## Tests et recette

- Comparer la concaténation des trajectoires utiles avec le plan initial sur une poche et son contour.
- Simuler un échec au deuxième fichier et vérifier qu’aucun paquet incomplet ne remplace le précédent. Conserver les tests historiques du mode intégré.

## Point de vigilance

Regrouper toutes les opérations par outil risquerait de détacher la pièce avant sa finition. Respecter les dépendances du projet.

## Points d’entrée

`src/shared/lib/cncToolChange.ts`, `src/server/services/task-manager/workers/generateGcode.js`, `src/app/ui/widgets/CncLaserOutput/Output.tsx`, `src/app/toolpaths/ToolPathGroup.ts`, `test/cncToolChange.js`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
