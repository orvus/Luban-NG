# 05F — Générer des éprouvettes CNC comparables

**Statut** · todo

**Priorité** · P1

**Prérequis** · [05C](05c-associer-les-reglages-a-la-machine-au-materiau-et-a-loutil.md), [05D](05d-comparer-les-parametres-de-coupe-cnc-aux-donnees-de-la-fraise.md)

**Domaines** · cnc, ui, test

## Résultat attendu

Choisir des réglages d’ébauche ou de finition en comparant plusieurs rainures et poches repérées sur le même brut.

## Travail demandé

- Créer des motifs de même géométrie et faire varier, au choix, avance, profondeur de passe ou recouvrement dans les limites déclarées.
- Maintenir la même fraise par série et prévoir un plan des repères indépendant de l’usinage. Montrer ordre, dimensions et limites du brut avant export.
- Rattacher aux essais les dimensions relevées, l’état de surface, les observations et les paramètres réellement exécutés.

## Critères d’acceptation

- [ ] Une série de deux avances par trois profondeurs de passe produit six motifs identifiés et une profondeur finale commune.
- [ ] Une configuration incompatible avec la longueur utile, les fixations ou l’épaisseur du brut est localisée et écartée de l’export.

## Tests et recette

- Contrôler la profondeur finale, le nombre de passes et le repérage de chaque rainure sur une série synthétique.
- Tester un motif plus étroit que la fraise, une zone bridée et une profondeur non divisible par le pas choisi.

## Point de vigilance

La comparaison perd sa valeur si plusieurs conditions changent à l’insu de l’opérateur. Enregistrer tous les paramètres et distinguer les variables des constantes.

## Points d’entrée

`src/app/ui/views/MaterialTestConfigurations/`, `src/app/ui/views/ToolPathConfigurations/cnc/`, `src/app/flux/cnc/`, `src/app/toolpaths/ToolPathGroup.ts`, `test/`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
