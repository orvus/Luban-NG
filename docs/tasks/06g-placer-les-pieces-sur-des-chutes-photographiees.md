# 06G — Placer les pièces sur des chutes photographiées

**Statut** · todo

**Priorité** · P1

**Prérequis** · [04I](04i-repartir-automatiquement-les-pieces-sur-plusieurs-plaques.md), [06F](06f-corriger-la-perspective-de-la-camera-et-mesurer-lerreur-de-placem.md)

**Domaines** · laser, ui, import

## Résultat attendu

Réutiliser les zones restantes d’une plaque irrégulière en évitant les découpes précédentes et les fixations.

## Travail demandé

- Détecter le contour de la chute depuis le fond recalé ou une photo importée avec repères connus. Permettre le tracé manuel et la correction des sommets.
- Marquer trous, zones brûlées, défauts et fixations. Intégrer la marge d’incertitude de la capture au polygone utilisable après validation visuelle.
- Envoyer ce polygone au moteur d’imbrication et conserver forme, dimensions et matière de la chute. Exiger un nouveau repérage si elle est déplacée.

## Critères d’acceptation

- [ ] Une chute en L avec un trou et une bride ne reçoit aucun parcours hors matière ni dans les deux exclusions. Un contour incertain est distingué des bords confirmés.
- [ ] Après déplacement de la chute, sa géométrie enregistrée reste disponible et son ancien placement ne peut pas être réutilisé sans confirmation du nouveau repère.

## Tests et recette

- Tester un fond contrasté puis un support sombre avec ombres. Corriger le contour et vérifier les marges réelles de chaque pièce.
- Placer une forme trop grande sur une chute trouée puis ajouter une seconde chute. Vérifier la répartition et l’identité des fichiers.

## Point de vigilance

La détection visuelle peut prendre une ombre pour de la matière. Exiger une validation des surfaces et des exclusions avant imbrication.

## Points d’entrée

`src/app/ui/widgets/LaserCameraAidBackground/`, `src/app/ui/widgets/LaserSetBackground/`, `src/app/ui/SVGEditor/`, `src/app/workers/`, `src/shared/lib/clipper/`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
