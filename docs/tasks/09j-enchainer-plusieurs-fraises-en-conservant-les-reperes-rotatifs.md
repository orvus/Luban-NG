# 09J — Enchaîner plusieurs fraises en conservant les repères rotatifs

**Statut** · todo

**Priorité** · P1

**Prérequis** · [07B](07b-guider-le-changement-manuel-de-fraise-et-le-recalage.md), [09D](09d-simuler-les-mouvements-rotatifs-et-leurs-collisions.md), [09E](09e-indexer-laxe-b-pour-travailler-sur-plusieurs-faces.md)

**Domaines** · rotary, cnc, gcode, machine

## Résultat attendu

Préparer l’ébauche et la finition d’une pièce rotative avec des fichiers séparés et un contrôle d’origine à chaque changement.

## Travail demandé

- Réutiliser le découpage par étape et conserver dans le manifeste la référence de l’axe, le zéro angulaire, le diamètre initial et les positions de prise.
- Guider la vérification manuelle de XY, de la référence Z et de B pour chaque nouvelle fraise. Garder le contrôle de changement intégré désactivé sur le rotatif.
- Rejouer les étapes sur le même brut virtuel avec les dimensions de chaque outil. Signaler toute perte de repère ou changement de serrage.

## Critères d’acceptation

- [ ] Deux fraises produisent deux fichiers indépendants et une fiche de recalage. Aucune séquence automatique de changement ou de palpage plan ne figure dans les fichiers.
- [ ] Une orientation B différente de celle attendue ou une longueur sortie inconnue invalide la préparation correspondante. Aucun fichier ne démarre seul.

## Tests et recette

- Simuler une ébauche cylindrique puis la finition d’un détail asymétrique et comparer sa position angulaire avant et après le changement.
- Tester un mandrin desserré, un redémarrage et une fraise dont l’écrou touche les mors. Vérifier le maintien du refus historique du mode intégré.

## Point de vigilance

Après déplacement du brut, le zéro mémorisé ne prouve pas sa position réelle. Exiger une nouvelle référence mesurée avant toute reprise guidée.

## Points d’entrée

`src/shared/lib/cncToolChange.ts`, `test/cncToolChange.js`, `src/server/services/task-manager/workers/generateGcode.js`, `src/app/ui/widgets/CncLaserOutput/Output.tsx`, `src/app/ui/views/Cnc3DVisualizer/Env4Axis.jsx`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
