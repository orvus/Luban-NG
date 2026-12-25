# Recette 03C et 04B · Historique et import DXF

Point de départ `develop` à la révision `bed8158`. L’éditeur avait déjà des commandes réversibles par geste, des calques de dessin, un plan d’opérations et un import SVG en millimètres. L’ancien trajet DXF ne présentait ni confirmation d’unité ni filtre avant création de l’objet.

## 03C · Revenir à un état connu

1. Dans l’atelier CNC ou laser, déplier **Historique** au-dessus des onglets Modifier et Traiter. Le numéro désigne la position courante, le second nombre la taille de l’historique. La ligne bleue correspond à la position courante. Les lignes grisées restent rétablissables.
2. Sélectionner dix objets, les déplacer d’un seul glissement et annuler. Les dix positions précédentes doivent revenir ensemble. Rétablir, dupliquer, supprimer deux objets hors ordre et réactiver un objet masqué. Parcourir tout l’historique dans les deux sens et comparer les identifiants, les positions et l’ordre des objets.
3. Enregistrer, modifier une opération et annuler. **Modifié** disparaît au retour au contenu enregistré. Rétablir puis annuler, modifier un calque et vérifier que l’ancien rétablissement est indisponible. Un numéro identique sur une autre branche ne désigne jamais l’ancien enregistrement. Au-delà des vingt dernières entrées, un enregistrement inaccessible est signalé.
4. Supprimer une partie des objets référencés par une opération. La référence manquante doit rester visible au contrôle des opérations. Annuler pour la restaurer. Une nouvelle génération est nécessaire si un calcul est devenu obsolète. Le retour dans l’historique ne réémet aucune commande machine.
5. Pour le laser, importer un SVG multicolore et accepter la séparation par couleur. Chaque calque et ses opérations constituent ensemble une seule entrée d’import. L’annulation dépile les opérations avant les objets correspondants.

## 04B · Contrôler le plan avant de l’importer

1. Déposer un DXF texte ou le sélectionner depuis le bouton d’import. Vérifier l’unité de dessin, l’encombrement et la cote témoin. Cette cote mesure le grand côté de la boîte du premier couple calque et couleur retenu. La modifier en changeant de sélection ou d’unité.
2. Si `$INSUNITS` est absent ou inconnu, les millimètres sont proposés. **Importer** reste désactivé jusqu’à confirmation. Changer d’unité annule cette confirmation. Les calques masqués sont décochés par défaut.
3. Les annotations, cotes, références cycliques et entités non traduites sont comptées dans les éléments ignorés. Pour des éléments hors plan, choisir leur exclusion ou annuler l’import. Aucune projection automatique n’est réalisée.
4. Décocher les repères puis importer. Le SVG physique transmis à l’éditeur ne contient que les contours retenus. Les calques DXF sont des filtres d’entrée. L’objet SVG conserve le repérage commun et les couleurs. L’atelier laser peut ensuite les séparer. L’import conserve le contrôle de dépassement de l’espace de travail.
5. Le plan de référence dans `test/dxfPhysical.js` contient un cercle de diamètre 1 pouce et un bloc avec origine décalée, deux perçages, facteur 2 et angle 90°. Les centres attendus en unités du dessin sont (1, 4) et (−1, 2). La version métrique est construite en multipliant les coordonnées par 25,4. Une fois le contour seul retenu, le parseur SVG relit un diamètre de 25,4 mm à 0,01 mm près.

## Vérifications logicielles

Sous Linux, Node 20.19.6, les 451 assertions ciblées sont passées avec cette commande.

```sh
node_modules/.bin/tape -r @babel/register test/dxfPhysical.js test/editorHistory.js test/drawingLayers.js test/operationPlan.js test/hardwareProfiles.js
```

- Les essais de commandes comparent les deux extrémités de l’historique sérialisées, la suppression d’une branche, la limite de vingt entrées et le retour arrière d’un import interrompu. Le banc de profils couvre l’indicateur de modification et la réouverture de la géométrie de 25,4 × 7 mm en CNC et laser, à plat et en rotatif. Les groupes de parcours rejettent des réponses tardives. Les modèles et transports sont simulés.
- Les plans synthétiques en pouces et en millimètres produisent les mêmes points, à moins de 0,00001 mm d’écart. Le contrôle porte aussi sur les arcs, les deux variantes de polylignes avec courbure, les splines avec points de contrôle et poids positifs, le bloc cyclique, les couleurs héritées et la suppression effective des calques exclus du SVG. La tolérance de discrétisation est de 0,005 mm après mise à l’échelle. Le test de spline rationnelle contrôle le milieu de chaque corde.
- Les captures proviennent des composants réels du panneau et du dialogue sous Electron 15, avec projet A350 et données simulés dans une fenêtre isolée. La colonne avant montre le panneau d’origine, sans historique ni dialogue préalable au DXF. La boîte après modification montre une platine de 4 × 2 unités choisies en pouces. Le test a vérifié le blocage puis la confirmation, la désélection et le résultat remis par la boîte de dialogue en CNC et laser, en français et anglais, y compris à 560 × 696 px.

| Panneau avant | Historique après | Contrôle DXF après |
| --- | --- | --- |
| ![Panneau d’origine](media/editeur/03C-avant.png) | ![Historique avec position et enregistrement](media/editeur/03C-apres.png) | ![Unité et exclusion à confirmer](media/editeur/04B-apres.png) |

## Limites de cette recette

Les DXF binaires, les splines sans réseau de contrôle exploitable, les objets 3D et les entités non prises en charge ne sont pas convertis en trajectoires. Les fichiers complexes ont des plafonds de taille, de répétition et de points. L’aperçu d’un dessin sans unité est calculé initialement en millimètres, puis les courbes sont recalculées à l’échelle confirmée pour l’import.

Aucun essai sur une machine réelle ni transfert. Les paramètres de coupe, la largeur du trait, les compensations et les hauteurs de dégagement ne sont pas modifiés. Le contrôle interactif du cycle complet fichier DXF, projet enregistré, réouverture et export sur Windows reste à effectuer.
