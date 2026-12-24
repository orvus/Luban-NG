# 01D — Contrôler le repère de travail et les déplacements manuels

**Statut** · todo

**Priorité** · P0

**Prérequis** · [01B](01b-calculer-les-courses-utiles-avec-quick-swap-et-les-renforts.md), [01C](01c-verifier-la-tete-et-le-montage-a-la-connexion.md)

**Domaines** · machine, ui, rotary, test

## Résultat attendu

Savoir où se trouve la tête et ce que signifie un retour à l’origine avant tout déplacement.

## Travail demandé

- Afficher séparément les coordonnées machine et pièce, les axes disponibles, l’origine choisie et la fraîcheur de la dernière mesure. Indiquer les rotations en degrés.
- Auditer les séquences existantes de retour à l’origine, les zéros numériques et les signes des décalages. Vérifier la marge de dégagement avant tout mouvement latéral.
- Rendre le cadrage et les déplacements indisponibles lorsque la position, la course ou le mode de pilotage requis sont inconnus. Montrer la cause et conserver la prévisualisation hors ligne.

## Critères d’acceptation

- [ ] Un déplacement prévu hors course ou à partir de données périmées ne produit aucune commande. La valeur zéro est reconnue sur tous les axes pris en charge.
- [ ] Après une erreur sur un mouvement préparatoire, aucun mouvement suivant ne part et le repère est indiqué comme à vérifier.

## Tests et recette

- Rejouer les tests de retour à l’origine avec X ou Y nul, origine décalée, et Z de dégagement supérieur à la course disponible.
- Sur contrôleur simulé, interrompre la connexion entre deux mouvements et vérifier que la reconnexion ne poursuit pas la séquence.

## Point de vigilance

Une trajectoire dans les courses peut heurter un obstacle. Distinguer la validité du repère de la vérification des fixations et du volume balayé.

## Points d’entrée

`src/app/lib/goToOriginSequence.js`, `src/app/lib/originPlausibility.js`, `src/app/ui/widgets/ConnectionControl/`, `src/server/services/machine/setWorkOriginGcode.js`, `test/goToOriginSequence.js`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
