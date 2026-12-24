# 08G — Visualiser l’exposition laser et les passages cumulés

**Statut** · todo

**Priorité** · P1

**Prérequis** · [06A](06a-mesurer-la-largeur-de-coupe-et-choisir-un-jeu-dassemblage.md), [08B](08b-piloter-la-simulation-avec-lecture-pause-et-curseur.md), [08E](08e-decrire-le-bridage-et-les-volumes-des-tetes.md)

**Domaines** · laser, ui, gcode

## Résultat attendu

Repérer avant la gravure une ligne tracée deux fois, une zone oubliée ou un déplacement pendant lequel le faisceau reste actif.

## Travail demandé

- Tracer les segments avec largeur de coupe mesurée ou largeur de faisceau renseignée selon l’opération. Afficher séparément le nombre de passages et l’exposition relative.
- Tenir compte des variations de puissance, des vitesses connues, des arrêts et du mode de modulation interprété. Séparer gravure, découpe et déplacement sans émission.
- Superposer les zones interdites du montage et relier tout passage suspect à son opération et à sa ligne source.

## Critères d’acceptation

- [ ] Deux trajets identiques à vitesse et puissance constantes doublent le compteur et l’indicateur relatif dans la zone commune.
- [ ] Une liaison avec puissance nulle reste sans exposition. Un arrêt avec émission possible déclenche une alerte explicite sans division par zéro.

## Tests et recette

- Comparer deux carrés superposés puis décalés et vérifier la carte au niveau de leur intersection.
- Relire un balayage à puissance variable puis une commande non reconnue. Identifier les portions dont l’exposition ne peut pas être calculée.

## Point de vigilance

L’exposition relative ne prédit ni couleur exacte, ni profondeur, ni risque d’incendie. Ne pas déduire une découpe traversante du seul rendu.

## Points d’entrée

`src/app/ui/widgets/LaserVisualizer/Visualizer.tsx`, `src/app/flux/laser/index.ts`, `src/app/workers/GcodeToBufferGeometry/GcodeToBufferGeometryWorkspace.ts`, `src/shared/lib/gcodeToolPath.js`, `src/app/lib/renderer/ViewPathRenderer.js`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
