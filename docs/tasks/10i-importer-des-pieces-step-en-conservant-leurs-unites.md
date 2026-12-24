# 10I — Importer des pièces STEP en conservant leurs unités

**Statut** · todo

**Priorité** · P2

**Prérequis** · [04A](04a-importer-les-svg-a-leurs-dimensions-reelles.md), [10A](10a-auditer-les-moteurs-de-trajectoires-du-fork.md)

**Domaines** · import, cnc, infra

## Résultat attendu

Charger directement une pièce de CAO en .step ou .stp et préparer un modèle exploitable sans conversion manuelle préalable en STL.

## Travail demandé

- Évaluer un lecteur STEP local compatible avec la licence et les plateformes du fork. Documenter les variantes prises en charge, les limites et les dépendances à distribuer.
- Conserver unités, noms de corps, placements d’assemblage et références aux faces et arêtes. Convertir en millimètres une fois et trianguler selon une tolérance réglable.
- Charger hors du fil principal avec limites de ressources et annulation. Permettre de sélectionner un composant et afficher les dimensions avant insertion.

## Critères d’acceptation

- [ ] Un bloc de 25,4 mm et son équivalent en pouces donnent les mêmes cotes. Un assemblage de deux corps décalés conserve leur placement relatif.
- [ ] Le maillage d’affichage peut changer de finesse sans modifier les cotes de référence ni les identifiants de sélection de la pièce chargée.

## Tests et recette

- Importer deux fichiers témoins de variantes documentées et comparer dimensions, nombre de corps et transformations aux références CAO.
- Tester un fichier tronqué, une unité inconnue, une annulation et une plateforme sans lecteur. Contrôler les imports STL existants.

## Point de vigilance

La triangulation seule perd la topologie nécessaire aux opérations ultérieures. Conserver la forme exacte quand elle est disponible et signaler les approximations.

## Points d’entrée

`src/server/services/api/api-file.js`, `src/app/workers/loadModel.ts`, `src/app/models/ThreeModel.ts`, `src/server/lib/MeshProcess/`, `package.json`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
