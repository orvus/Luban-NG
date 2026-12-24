# 06F — Corriger la perspective de la caméra et mesurer l’erreur de placement

**Statut** · todo

**Priorité** · P1

**Prérequis** · [01A](01a-decrire-les-configurations-materielles-de-la-famille-a350.md), [05A](05a-centraliser-les-matieres-et-les-epaisseurs-mesurees.md)

**Domaines** · laser, machine, ui, test

## Résultat attendu

Placer un motif sur la vue réelle du plateau en connaissant la précision de la capture du module 10 W en trois axes.

## Travail demandé

- Compléter la calibration existante avec une mire répartie sur le plateau, correction de déformation optique puis transformation de perspective vers le plan de la matière.
- Conserver le profil par machine, montage et hauteur de surface. Afficher erreur moyenne et maximale en mm sur des points de contrôle indépendants, avec carte des écarts.
- Superposer image brute, image corrigée et vecteurs avec transparence réglable. Proposer un recalage manuel et signaler une capture ancienne ou non compatible.

## Critères d’acceptation

- [ ] Une mire synthétique déformée et sans bruit retrouve ses points de contrôle à 0,1 mm près. Pour une capture physique, l’écran affiche les erreurs mesurées au centre et en périphérie.
- [ ] Une mire dégénérée, une hauteur modifiée ou un dépassement du seuil choisi invalident le placement automatique. Aucun fond de caméra ne devient un motif à graver.

## Tests et recette

- Injecter une grille avec perspective et distorsion radiale connues puis contrôler les points réservés à la mesure.
- Tester caméra absente, point aberrant, image périmée et passage en rotatif. Vérifier le retour au positionnement manuel.

## Point de vigilance

Un bon ajustement sur les repères utilisés peut masquer des erreurs ailleurs. Contrôler la précision sur des repères indépendants sans annoncer de tolérance matérielle garantie.

## Points d’entrée

`src/app/ui/widgets/LaserCameraAidBackground/`, `src/server/lib/image-stitch.js`, `src/server/services/task-manager/workers/imageRemap.ts`, `src/app/ui/widgets/LaserVisualizer/`, `test/`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
