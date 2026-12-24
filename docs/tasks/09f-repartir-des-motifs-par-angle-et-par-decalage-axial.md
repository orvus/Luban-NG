# 09F — Répartir des motifs par angle et par décalage axial

**Statut** · todo

**Priorité** · P1

**Prérequis** · [09B](09b-synchroniser-la-vue-deroulee-et-la-vue-3d-en-temps-reel.md)

**Domaines** · rotary, ui, cnc, laser

## Résultat attendu

Répéter des inscriptions, des graduations ou des perçages autour d’une pièce en modifiant un seul motif source.

## Travail demandé

- Proposer angle de départ, nombre d’occurrences, pas ou secteur total, sens, décalage axial et alternance de rangées.
- Distinguer un tour fermé sans doublon et un secteur ouvert avec extrémités. Conserver les liens à la source et permettre d’exclure des occurrences.
- Détecter recouvrements involontaires et sorties de la longueur disponible. Montrer les valeurs en degrés et en millimètres.

## Critères d’acceptation

- [ ] Douze répétitions sur un tour fermé donnent douze positions de 0° à 330°. Trois sur un demi-tour avec bornes incluses donnent 0°, 90° et 180°.
- [ ] Modifier l’original met à jour toutes les copies liées sans recréer une occurrence exclue.

## Tests et recette

- Contrôler le nombre de contours après export sur deux rangées décalées de 15°.
- Tester une occurrence unique, un secteur inversé, une copie sur le raccord et un pas axial qui déborde sur le mandrin.

## Point de vigilance

Un motif périodique ne doit pas être coupé deux fois au zéro. Distinguer les répétitions volontaires des doublons de projection.

## Points d’entrée

`src/app/models/ModelGroup2D.ts`, `src/app/toolpaths/ToolPathGroup.ts`, `src/app/ui/views/Cnc3DVisualizer/Env4Axis.jsx`, `src/app/ui/widgets/CNCVisualizer/Visualizer.tsx`, `src/app/ui/widgets/LaserVisualizer/Visualizer.tsx`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
