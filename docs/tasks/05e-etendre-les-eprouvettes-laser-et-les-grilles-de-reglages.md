# 05E — Étendre les éprouvettes laser et les grilles de réglages

**Statut** · todo

**Priorité** · P1

**Prérequis** · [05C](05c-associer-les-reglages-a-la-machine-au-materiau-et-a-loutil.md)

**Domaines** · laser, ui, test

## Résultat attendu

Comparer des réglages du laser 10 W sur une petite chute en gardant la correspondance entre chaque case et ses paramètres.

## Travail demandé

- Réutiliser les grilles et le test de vitesse du fork. Ajouter le choix des deux variables parmi vitesse, puissance, passes et intervalle selon le mode de gravure ou de découpe.
- Afficher l’encombrement réel avec légendes, espacements, sens de lecture et cases ignorées. Permettre un test de mise au point dans la plage validée du montage.
- Donner un identifiant à chaque case, enregistrer les valeurs fixes et transmettre les résultats à la fiche matière après sélection.

## Critères d’acceptation

- [ ] Une grille de trois vitesses par quatre puissances donne douze cases attribuées sans ambiguïté. Les libellés restent à l’intérieur de la chute déclarée.
- [ ] Les cases hors limites sont signalées avant export. Aucun essai ne démarre à la création de la grille.

## Tests et recette

- Comparer les coordonnées et valeurs exportées à celles des douze cases, puis contrôler le test de vitesse historique.
- Tester une plage inversée, un nombre de passes fractionnaire, un paramètre inapplicable et une chute trop petite pour les légendes.

## Point de vigilance

Une grille extrême peut surchauffer le support. Appliquer les limites du profil, montrer les combinaisons à contrôler et imposer une validation avant lancement.

## Points d’entrée

`src/app/ui/views/MaterialTestConfigurations/`, `src/app/flux/operation-history/AddMaterialTestGenerate.js`, `src/app/ui/widgets/LaserTestFocus/`, `test/cutSpeedPattern.js`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
