# 12D — Composer des textes droits, courbes et des plaques gravées

**Statut** · todo

**Priorité** · P2

**Prérequis** · [12A](12a-creer-une-bibliotheque-de-generateurs-parametriques.md), [04E](04e-regler-lepaisseur-des-traits-et-les-convertir-en-contours.md)

**Domaines** · ui, cnc, laser

## Résultat attendu

Préparer un médaillon, une plaque nominative ou un marquage le long d’un tracé sans convertir prématurément le texte.

## Travail demandé

- Proposer texte multiligne, police, hauteur en mm, interlettrage, alignement, longueur maximale, texte sur cercle ou chemin et orientation intérieure ou extérieure.
- Créer une plaque rectangulaire ou ronde avec coins, trous, marges et zones réservées. Séparer gravure, perçages et contour.
- Conserver le texte et une copie de ses contours pour la portabilité. Prévisualiser les dépassements, glyphes manquants et ponts nécessaires à un pochoir.

## Critères d’acceptation

- [ ] Sur un disque, un texte centré en arc conserve son orientation après déplacement et son rayon après réouverture. Les accents et contreformes restent présents.
- [ ] Une étiquette trop courte signale la ligne en débordement. Le choix de redimensionner ou de modifier le texte reste explicite.

## Tests et recette

- Tester un nom accentué, des lettres à contreformes et deux lignes sur une plaque à trous. Vérifier la séparation des opérations.
- Ouvrir sur un poste sans la police, inverser le sens d’un chemin et saisir une chaîne plus longue que son périmètre. Contrôler le maintien de la dernière géométrie valide.

## Point de vigilance

Une substitution de police peut changer l’encombrement et les cotes. Interdire toute substitution silencieuse.

## Points d’entrée

`src/app/ui/SVGEditor/TextActions.js`, `src/app/ui/widgets/CncLaserShared/TextParameters.jsx`, `src/app/flux/text/`, `src/shared/lib/SVGParser/TextParser.js`, `src/app/ui/SVGEditor/SVGShapeLibrary/`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
