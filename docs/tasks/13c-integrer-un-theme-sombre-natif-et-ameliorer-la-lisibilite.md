# 13C — Intégrer un thème sombre natif et améliorer la lisibilité

**Statut** · todo

**Priorité** · P2

**Prérequis** · [13A](13a-simplifier-les-espaces-de-travail-cnc-et-laser.md)

**Domaines** · ui, test

## Résultat attendu

Travailler en mode clair, sombre ou synchronisé avec le système tout en distinguant objets, trajectoires, alertes et fond caméra.

## Travail demandé

- Centraliser les couleurs des panneaux, champs, menus, fenêtres secondaires et canevas. Prendre en charge le changement de thème système sans redémarrage.
- Adapter la grille, les annotations et la sélection aux fonds clairs, sombres et photographiques. Évaluer les solutions de contraste du dépôt rmcc/Luban sans modifier les couleurs sources.
- Doubler les codes couleur critiques par texte ou pictogramme et rendre le focus clavier visible.

## Critères d’acceptation

- [ ] Les textes courants atteignent un rapport de contraste de 4,5 pour 1 sur les fonds contrôlés. Les alertes restent compréhensibles sans perception des couleurs.
- [ ] Changer le thème ne modifie ni les couleurs importées, ni les associations d’opérations, ni les fichiers générés.

## Tests et recette

- Comparer les écrans de préparation, aperçu, console et export dans les trois modes, avec et sans photographie en arrière-plan.
- Passer en thème sombre avec un SVG blanc et noir multicalque et un panneau détaché. Vérifier visibilité, sélection et intégrité des couleurs du fichier.

## Point de vigilance

Une correction de contraste appliquée au modèle au lieu de sa représentation peut modifier l’affectation des opérations laser. Isoler les styles de rendu.

## Points d’entrée

`src/app/styles/`, `src/app/ui/layouts/styles/`, `src/app/ui/SVGEditor/`, `src/app/toolpaths/toolpathColors.ts`, `src/main.js`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
