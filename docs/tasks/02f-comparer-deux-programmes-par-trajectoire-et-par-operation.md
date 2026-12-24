# 02F — Comparer deux programmes par trajectoire et par opération

**Statut** · todo

**Priorité** · P0

**Prérequis** · [02A](02a-lire-le-g-code-final-et-reconstituer-les-mouvements.md), [02D](02d-presenter-un-rapport-de-controle-exploitable-avant-envoi.md)

**Domaines** · gcode, ui, test

## Résultat attendu

Expliquer ce qui change entre deux réglages ou entre Luban officiel, Luban-Next et Luban NG avant de lancer un nouvel usinage.

## Travail demandé

- Importer deux fichiers ou reprendre deux versions d’un même projet. Proposer une comparaison du texte brut et une comparaison des événements interprétés dans un même repère.
- Aligner les opérations connues et les séquences de mouvement. Séparer modifications géométriques, ordre, vitesses, puissance, activation de l’outil et changements de repère.
- Afficher les ajouts, suppressions et déplacements avec les lignes des deux fichiers, les écarts maximaux et les tolérances choisies. Permettre l’export du bilan.

## Critères d’acceptation

- [ ] Les différences de commentaires et de format numérique restent visibles en mode texte sans créer de fausse différence de trajectoire.
- [ ] Un changement de profondeur, de puissance ou d’ordre des opérations apparaît dans la catégorie correspondante. Une portion non interprétable reste explicitement non comparée.

## Tests et recette

- Comparer une trajectoire en absolu à la même en relatif, avec commentaires différents. Vérifier la concordance géométrique et l’écart textuel.
- Modifier une seule consigne, inverser deux opérations puis introduire une commande inconnue. Vérifier les lignes associées et le statut du bilan.

## Point de vigilance

Une géométrie identique peut produire un résultat différent si l’ordre ou l’état de l’outil change. Comparer séparément ces dimensions.

## Points d’entrée

`src/shared/lib/gcodeInterpreter.js`, `src/app/ui/widgets/GCode/`, `src/app/ui/widgets/WorkspaceVisualizer/`, `src/app/flux/workspace/`, `test/fixtures/`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
