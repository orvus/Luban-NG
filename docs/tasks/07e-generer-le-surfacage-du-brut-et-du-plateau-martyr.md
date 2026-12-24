# 07E — Générer le surfaçage du brut et du plateau martyr

**Statut** · todo

**Priorité** · P1

**Prérequis** · [02B](02b-verifier-les-courses-et-la-profondeur-sur-chaque-mouvement.md), [05B](05b-constituer-une-bibliotheque-de-fraises-et-de-porte-outils.md), [07B](07b-guider-le-changement-manuel-de-fraise-et-le-recalage.md)

**Domaines** · cnc, ui, gcode

## Résultat attendu

Préparer une face plane sur une zone définie sans dessiner chaque ligne de balayage.

## Travail demandé

- Définir le rectangle, la référence en Z, la matière à retirer, la profondeur par passe, le recouvrement et le sens des balayages.
- Calculer les bords réellement couverts par la fraise et les dépassements nécessaires. Présenter les zones exclues du montage et les limites de course.
- Afficher la hauteur finale et la référence à utiliser pour les opérations suivantes.

## Critères d’acceptation

- [ ] Pour 0,7 mm à retirer par passes de 0,3 mm au maximum, les profondeurs cumulées sont 0,3, 0,6 et 0,7 mm.
- [ ] La zone demandée est couverte sans bande oubliée ou les manques sont signalés avant export. Un passage hors course invalide le parcours.

## Tests et recette

- Comparer la couverture simulée d’un rectangle dont la largeur n’est pas un multiple du pas avec la zone voulue.
- Tester un bord du plateau, un pas nul et un brut plus petit que l’outil. Vérifier la référence Z de l’étape suivante.

## Point de vigilance

Le bord de la fraise dépasse son centre. Contrôler son emprise complète et conserver les exclusions même pendant les liaisons.

## Points d’entrée

`src/app/ui/pages/cnc-main/modals/JobSetupView.tsx`, `src/app/flux/cnc/index.ts`, `src/server/lib/cnc/`, `src/server/services/task-manager/workers/generateToolPath.ts`, `src/app/ui/widgets/CNCVisualizer/Visualizer.tsx`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
