# 07D — Compenser le diamètre réel et choisir le côté de coupe

**Statut** · todo

**Priorité** · P1

**Prérequis** · [03B](03b-piloter-les-operations-independamment-des-calques.md), [05B](05b-constituer-une-bibliotheque-de-fraises-et-de-porte-outils.md)

**Domaines** · cnc, gcode, ui

## Résultat attendu

Respecter les cotes d’un tenon, d’un logement et d’un contour en tenant compte du diamètre mesuré de la fraise.

## Travail demandé

- Proposer intérieur, extérieur ou sur le trait, avec diamètre effectif et correction de jeu signée distincte du rayon.
- Calculer le centre de la fraise une seule fois, afficher le profil fini et traiter les îlots et les contours inversés.
- Repérer les détails plus étroits que l’outil et indiquer les contours ouverts qui demandent un choix explicite.

## Critères d’acceptation

- [ ] Sur un cercle de diamètre 20 mm et une fraise de 3 mm sans jeu, le diamètre du parcours vaut 17, 20 ou 23 mm selon le côté.
- [ ] Passer à une fraise mesurée à 2,96 mm actualise le trajet sans modifier le dessin. Le G-code relu respecte le côté affiché.

## Tests et recette

- Tester un cercle intérieur dans un contour extérieur avec sens de tracé inversé.
- Vérifier qu’une rainure de 2 mm signale l’incompatibilité avec une fraise de 3 mm et que le traitement Gerber reste inchangé.

## Point de vigilance

Une correction cumulée par le dessin, le moteur puis le contrôleur fausserait toutes les cotes. Désigner un seul responsable du décalage.

## Points d’entrée

`src/app/ui/views/ToolPathConfigurations/cnc/CncParameters.jsx`, `src/shared/lib/clipper/`, `src/server/services/task-manager/workers/generateToolPath.ts`, `src/app/toolpaths/ToolPath.ts`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
