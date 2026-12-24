# 05D — Comparer les paramètres de coupe CNC aux données de la fraise

**Statut** · todo

**Priorité** · P1

**Prérequis** · [05B](05b-constituer-une-bibliotheque-de-fraises-et-de-porte-outils.md), [05C](05c-associer-les-reglages-a-la-machine-au-materiau-et-a-loutil.md)

**Domaines** · cnc, ui, test

## Résultat attendu

Comprendre l’effet d’un changement de broche, d’avance ou de nombre de dents avant de lancer un essai.

## Travail demandé

- Dans le domaine des outils, fournir une fonction pure de calcul de l’avance par dent et de son inverse, avec unités et provenance des plages conseillées. Réserver son intégration dans le parcours interactif à 07C.
- Comparer les valeurs aux limites documentées de la machine, du montage et de l’outil. Vérifier la profondeur atteinte, la longueur utile et la sortie.
- Afficher l’écart et le paramètre en cause avant toute modification. Soumettre toute correction à confirmation.

## Critères d’acceptation

- [ ] Dans un test numérique, 600 mm/min à 10 000 tr/min avec deux dents donnent 0,03 mm par dent et le calcul inverse restitue 600 mm/min.
- [ ] Une vitesse inconnue rend le calcul indisponible. Une profondeur excédant la longueur utile est signalée même si la profondeur de chaque passe est faible.

## Tests et recette

- Vérifier le calcul direct et inverse avec une et deux dents et des unités explicites.
- Tester une broche à zéro, une valeur non finie, une limite absente et une fraise dont la queue toucherait les parois.

## Point de vigilance

Une valeur de calcul ne vaut pas recommandation de coupe. Ne déduire aucune plage acceptable de la seule puissance de 200 W.

## Points d’entrée

`src/app/ui/views/ToolPathConfigurations/cnc/`, `src/app/ui/views/CncToolManager/`, `src/app/flux/cnc/`, `test/`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
