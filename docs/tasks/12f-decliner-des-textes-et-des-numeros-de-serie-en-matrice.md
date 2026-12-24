# 12F — Décliner des textes et des numéros de série en matrice

**Statut** · todo

**Priorité** · P2

**Prérequis** · [12D](12d-composer-des-textes-droits-courbes-et-des-plaques-gravees.md), [12E](12e-generer-des-codes-qr-vectoriels-verifiables.md), [04I](04i-repartir-automatiquement-les-pieces-sur-plusieurs-plaques.md)

**Domaines** · ui, data, import, laser, cnc

## Résultat attendu

Produire en une seule préparation des étiquettes toutes différentes avec texte et code QR concordants.

## Travail demandé

- Définir un modèle avec champs variables, préfixe, suffixe, compteur de départ, pas et largeur avec zéros initiaux. Importer aussi des lignes CSV avec aperçu des colonnes et des accents.
- Composer une matrice avec nombre de lignes et colonnes, entraxes, marges et ordre par ligne, colonne ou serpentin. Lier chaque pièce à un enregistrement avant répartition par plaque.
- Contrôler champs manquants, débordements, doublons et codes non décodables. Fournir une liste de production par plaque et permettre de régénérer un sous-ensemble sans renuméroter le reste.

## Critères d’acceptation

- [ ] Une matrice de deux lignes et trois colonnes démarrant à 0098 produit les six identifiants de 0098 à 0103. Chaque code décodé correspond à son texte.
- [ ] Après répartition sur deux plaques puis réédition du seul numéro 0101, aucun autre identifiant ni aucune association de données ne change.

## Tests et recette

- Tester le passage de 0099 à 0100 en serpentin et l’import de noms accentués avec séparateur entre guillemets. Comparer liste, aperçu et codes.
- Tester un compteur de pas nul, des lignes dupliquées et un nom trop long. Vérifier le signalement ligne par ligne sans émission de fichier partiel involontaire.

## Point de vigilance

L’ordre de placement ne détermine pas l’identité de la pièce. Attribuer une clé stable à chaque enregistrement et préserver les zéros initiaux à l’import.

## Points d’entrée

`src/app/ui/SVGEditor/SVGShapeLibrary/`, `src/app/models/ModelGroup2D.ts`, `src/app/flux/project/`, `src/app/ui/widgets/CncLaserOutput/`, `test/`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
