# 13E — Achever la traduction française et harmoniser les unités

**Statut** · todo

**Priorité** · P2

**Prérequis** · [13A](13a-simplifier-les-espaces-de-travail-cnc-et-laser.md)

**Domaines** · ui, docs, data, test

## Résultat attendu

Disposer d’un parcours en français de l’import jusqu’aux diagnostics sans ambiguïté sur les unités ou les séparateurs décimaux.

## Travail demandé

- Inventorier les chaînes visibles de l’application et du serveur, y compris les ajouts de Luban-Next, les messages d’erreur, les infobulles, l’aide et les menus. Extraire les textes encore codés en dur.
- Établir un glossaire cohérent pour brut, fraise, avance, profondeur de passe, décalage d’origine, largeur de coupe et axe rotatif. Compléter les catalogues français et contrôler les variables de traduction.
- Accepter la virgule ou le point dans les champs numériques français, afficher l’unité de chaque valeur et maintenir le format requis dans les données techniques.

## Critères d’acceptation

- [ ] Le contrôle des catalogues ne relève aucune clé française manquante ni variable perdue sur les écrans couverts. Les éventuels noms propres et codes techniques sont recensés.
- [ ] Les entrées 1,25 et 1.25 représentent la même valeur. Le changement de langue ne modifie ni le projet ni les valeurs du G-code.

## Tests et recette

- Parcourir en français la création, la restauration, le contrôle d’un défaut et l’export CNC, laser et rotatif. Rechercher les clés brutes et textes tronqués.
- Tester les nombres négatifs, de petites valeurs, deux séparateurs contradictoires et une erreur renvoyée par le serveur. Vérifier le format numérique à l’export.

## Point de vigilance

La localisation ne doit jamais changer l’interprétation du G-code. Séparer la saisie utilisateur, la présentation et la sérialisation machine.

## Points d’entrée

`src/app/resources/i18n/fr/`, `src/server/i18n/fr/`, `src/app/lib/i18n.ts`, `src/app/lib/units.js`, `gulp/tasks/i18next.js`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
