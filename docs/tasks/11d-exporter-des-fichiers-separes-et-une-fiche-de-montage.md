# 11D — Exporter des fichiers séparés et une fiche de montage

**Statut** · todo

**Priorité** · P2

**Prérequis** · [02E](02e-lier-les-controles-au-fichier-reellement-envoye.md), [07A](07a-exporter-un-fichier-cnc-par-etape-et-par-fraise.md), [11B](11b-calibrer-le-decalage-entre-les-deux-tetes.md), [11C](11c-ordonner-les-etapes-de-fabrication-hybride.md)

**Domaines** · hybrid, gcode, cnc, laser, docs

## Résultat attendu

Fournir un dossier de fabrication ordonné avec un fichier par étape compatible et des instructions pour chaque changement de tête ou de fraise.

## Travail demandé

- Réutiliser l’export multifraise. Séparer les fichiers à chaque changement de tête, d’outil ou de montage et appliquer une seule fois la transformation validée de l’étape.
- Créer un manifeste et une fiche lisible indiquant numéro, fichier, tête, outil, origine, repères, mise au point ou référence Z, contrôles et révision du projet.
- Analyser chaque fichier final avec le bon profil puis vérifier l’ordre et l’exhaustivité du dossier. Distinguer une préparation hors ligne d’une étape autorisée à partir.

## Critères d’acceptation

- [ ] Un projet de gravure et de fraisage avec deux outils fournit trois fichiers numérotés et une fiche de montage. Aucun programme ne commande deux têtes.
- [ ] Une modification de calibration ou de géométrie invalide les étapes concernées. L’ancien dossier reste identifiable et ne reçoit aucun fichier mélangé.

## Tests et recette

- Relire les fichiers générés, projeter les repères en coordonnées pièce et comparer les points communs à la tolérance du projet.
- Simuler un fichier manquant, un doublon de numéro et une erreur d’écriture. Vérifier que le dossier incomplet n’est jamais annoncé comme prêt.

## Point de vigilance

Un dossier complet ne justifie aucun enchaînement automatique des têtes. L’installation et les contrôles de chaque étape sont indépendants.

## Points d’entrée

`src/app/ui/widgets/CncLaserOutput/`, `src/app/flux/editor/actions-process.ts`, `src/server/services/task-manager/workers/generateGcode.js`, `src/server/services/api/api-file.js`, `src/shared/lib/cncToolChange.ts`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
