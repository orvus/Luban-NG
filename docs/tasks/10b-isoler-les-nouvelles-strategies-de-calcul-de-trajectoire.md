# 10B — Isoler les nouvelles stratégies de calcul de trajectoire

**Statut** · todo

**Priorité** · P2

**Prérequis** · [10A](10a-auditer-les-moteurs-de-trajectoires-du-fork.md), [08A](08a-relire-les-fichiers-exportes-pour-construire-la-simulation.md)

**Domaines** · cnc, infra, gcode, test

## Résultat attendu

Introduire des parcours expérimentaux sans modifier les résultats des projets déjà usinés avec Luban Next.

## Travail demandé

- Définir un contrat versionné pour le brut, l’outil, les contours, les unités, les tolérances, les mouvements et les avertissements. Distinguer trajectoire de centre et profil nominal.
- Encapsuler le moteur historique et prévoir le choix explicite d’une stratégie par opération avec contrôle des capacités, progression et annulation.
- Réutiliser le même export, la même relecture et les mêmes contrôles pour toutes les stratégies. Refuser les résultats partiels ou périmés.

## Critères d’acceptation

- [ ] Un projet ancien conserve son moteur et des mouvements équivalents à la référence. Un nouveau calcul conserve son choix après réouverture.
- [ ] Une stratégie non installée ou incompatible indique pourquoi elle est indisponible et ne bascule pas silencieusement sur une autre.

## Tests et recette

- Injecter un générateur de test sur une poche et comparer le parcours obtenu dans le post-traitement et le simulateur.
- Annuler un calcul puis modifier l’outil avant son retour. Vérifier que le résultat périmé est ignoré et que le laser historique reste identique.

## Point de vigilance

Une interface ambiguë peut appliquer deux compensations. Définir les repères et le traitement du rayon à chaque frontière.

## Points d’entrée

`src/server/services/task-manager/workers/generateToolPath.ts`, `src/server/slicer/call-engine.js`, `src/app/toolpaths/ToolPath.ts`, `src/server/services/task-manager/workerManager.ts`, `src/server/lib/GcodeGenerator/GcodeGenerator.js`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
