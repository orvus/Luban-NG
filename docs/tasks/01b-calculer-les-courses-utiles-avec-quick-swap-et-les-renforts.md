# 01B — Calculer les courses utiles avec Quick Swap et les renforts

**Statut** · review

**Priorité** · P0

**Prérequis** · [00B](00b-constituer-un-corpus-de-non-regression-sans-machine.md), [01A](01a-decrire-les-configurations-materielles-de-la-famille-a350.md)

**Domaines** · machine, cnc, laser, rotary, test

## Résultat attendu

Afficher la même zone accessible dans la configuration du brut, le dessin, le cadrage et le contrôle final.

## Travail demandé

- Comparer le calcul existant de Luban-Next aux correctifs laser 55c65e2 et CNC f36c593 de rmcc/Luban. Documenter les écarts avant de reprendre une modification.
- Calculer les bornes minimales et maximales X, Y et Z dans le repère machine à partir des données propres à la tête. Appliquer chaque correction d’accessoire une seule fois après vérification de son domaine.
- Séparer les limites de déplacement de la surface utile du plateau et de la zone réduite par le montage rotatif. Signaler toute cote manquante ou contradictoire.

## Critères d’acceptation

- [x] Les quatre cas sans kit, Quick Swap seul, renforts seuls et les deux kits donnent des bornes traçables pour chaque tête. Les cas non documentés restent à confirmer.
- [x] Changer de montage recalcule les limites sans redimensionner ni déplacer les objets. Toute opération devenue inaccessible est signalée.

## Tests et recette

- Comparer les limites obtenues à une table indépendante issue des références matérielles pour les deux têtes. Doubler un identifiant de kit et vérifier l’absence de double correction.
- Tester une borne basse décalée, une course Z inconnue, un brut exactement à la limite et un dépassement de 0,1 mm.

## Point de vigilance

Le volume d’impression 3D ne suffit pas pour déduire les courses de la CNC. Une cote inconnue empêche de conclure à la compatibilité.

## Vérification de la branche

[Table des montages, sources, captures et réserves de validation](../validation-01b.md)

## Points d’entrée

`src/app/machines/rectangleWorkSize.js`, `src/app/machines/snapmaker-a350.ts`, `src/app/ui/pages/cnc-main/modals/JobSetupView.tsx`, `src/app/ui/pages/laser-main/modals/JobSetupView.tsx`, `test/rectangleWorkSize.js`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
