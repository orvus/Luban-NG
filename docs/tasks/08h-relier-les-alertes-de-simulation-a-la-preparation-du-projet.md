# 08H — Relier les alertes de simulation à la préparation du projet

**Statut** · todo

**Priorité** · P1

**Prérequis** · [08D](08d-comparer-la-matiere-restante-au-modele-cible.md), [08F](08f-detecter-les-collisions-sur-tout-le-trajet-de-la-tete.md), [08G](08g-visualiser-lexposition-laser-et-les-passages-cumules.md)

**Domaines** · ui, cnc, laser, machine

## Résultat attendu

Permettre de corriger un problème identifié sans chercher manuellement le trajet fautif dans le fichier.

## Travail demandé

- Réunir les résultats avec les contrôles géométriques de base sans doubler les alertes. Présenter gravité, périmètre analysé et interventions à vérifier.
- Ouvrir la simulation juste avant le défaut, isoler les objets concernés et proposer un retour aux paramètres de l’opération correspondante.
- Lier le rapport aux fichiers analysés et à la révision du montage. Invalider les résultats obsolètes et conserver les motifs de refus lors d’un export préparatoire.

## Critères d’acceptation

- [ ] Un clic sur une collision d’écrou retrouve la bonne étape et la bonne ligne, même si deux fichiers ont le même numéro de ligne.
- [ ] Déplacer la bride rend le diagnostic précédent caduc. Une collision confirmée empêche de présenter le lot comme prêt à usiner.

## Tests et recette

- Corriger un retrait insuffisant, régénérer et constater la disparition de l’alerte après nouvelle analyse.
- Tester un rapport provenant d’une autre révision et un montage incomplet. Vérifier qu’aucun état validé ne subsiste.

## Point de vigilance

Une simulation sans alerte ne garantit pas l’absence de danger sur le montage physique. Afficher les limites du calcul et conserver la vérification humaine.

## Points d’entrée

`src/app/ui/widgets/CncLaserOutput/Output.tsx`, `src/app/ui/pages/CncLaserShared/ProjectRightView.tsx`, `src/app/ui/widgets/WorkspaceVisualizer/Visualizer.jsx`, `src/app/ui/widgets/CncLaserList/ToolPathList/ToolPathListBox.jsx`, `src/app/flux/workspace/actions-gcode.ts`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
