# 10G — Graver à profondeur variable avec une fraise en V

**Statut** · todo

**Priorité** · P2

**Prérequis** · [05B](05b-constituer-une-bibliotheque-de-fraises-et-de-porte-outils.md), [08C](08c-afficher-progressivement-la-matiere-retiree-du-brut.md), [10B](10b-isoler-les-nouvelles-strategies-de-calcul-de-trajectoire.md)

**Domaines** · cnc, gcode, ui

## Résultat attendu

Graver des lettres, des motifs fins et des angles pointus en adaptant la profondeur à la largeur locale du dessin.

## Travail demandé

- Construire les lignes médianes de régions fermées et calculer la largeur disponible jusqu’aux contours voisins. Préserver les contreformes des lettres.
- Déduire la profondeur de l’angle inclus et de la largeur réelle du méplat de pointe. Limiter la profondeur selon la zone utile et le brut.
- Prévisualiser la largeur résultante. Signaler les détails trop fins et les aplats qui nécessitent un évidement complémentaire.

## Critères d’acceptation

- [ ] Pour une fraise idéale à 90° et une largeur de 2 mm, la profondeur géométrique vaut 1 mm. Avec un méplat de 0,2 mm, elle vaut 0,9 mm.
- [ ] Un trait plus fin que le méplat ne génère pas de profondeur négative. Une profondeur plafonnée rend le manque de largeur visible.

## Tests et recette

- Comparer la largeur simulée sur un tracé qui s’élargit progressivement et sur une lettre avec une contreforme.
- Tester un angle nul, un détail en pointe et une profondeur impossible. Vérifier que l’isolation Gerber à profondeur fixe est inchangée.

## Point de vigilance

Le demi-angle sert au calcul trigonométrique. Étiqueter explicitement l’angle inclus pour éviter une erreur de profondeur.

## Points d’entrée

`src/server/lib/cnc/vbitPocketDiameter.ts`, `src/server/lib/cnc/`, `src/shared/lib/clipper/`, `src/server/services/task-manager/workers/generateToolPath.ts`, `src/app/ui/views/ToolPathConfigurations/cnc/CncParameters.jsx`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
