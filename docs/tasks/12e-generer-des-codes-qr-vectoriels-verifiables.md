# 12E — Générer des codes QR vectoriels vérifiables

**Statut** · todo

**Priorité** · P2

**Prérequis** · [12A](12a-creer-une-bibliotheque-de-generateurs-parametriques.md), [05C](05c-associer-les-reglages-a-la-machine-au-materiau-et-a-loutil.md)

**Domaines** · ui, laser, cnc, test

## Résultat attendu

Marquer une pièce avec un identifiant ou un lien en conservant la lisibilité à la taille choisie.

## Travail demandé

- Encoder localement le contenu avec une bibliothèque éprouvée. Choisir niveau de correction, dimension finale et taille des modules. Préserver une zone calme d’au moins quatre modules.
- Regrouper les surfaces adjacentes en minimisant les doubles passages. Comparer le plus petit détail avec la résolution et la largeur d’outil renseignées.
- Prévoir une gravure témoin, une vérification par décodage du rendu et une vérification sur matière avant série.

## Critères d’acceptation

- [ ] Le décodage du rendu final restitue exactement chaque contenu de référence, y compris les caractères accentués. Modifier la taille conserve le carré et ses marges.
- [ ] Une taille incompatible avec le procédé ou une charge trop grande donne un diagnostic et une proposition de taille minimale lorsque les données le permettent.

## Tests et recette

- Encoder puis décoder un identifiant court et un contenu multilingue à deux niveaux de correction sur le rendu issu des tracés.
- Tester une marge envahie par le cadre, une taille très réduite et un texte qui dépasse la capacité de l’encodeur.

## Point de vigilance

Le décodage numérique ne prouve pas la lisibilité sur la matière. Conserver la validation sur une pièce témoin avant production répétée.

## Points d’entrée

`src/app/ui/SVGEditor/SVGShapeLibrary/`, `src/shared/lib/clipper/`, `src/shared/lib/SVGParser/`, `test/`, `package.json`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
