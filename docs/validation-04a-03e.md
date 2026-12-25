# Recette 04A et 03E · Échelle SVG et cotes du dessin

Base de travail `ebe710a` avec les calques 03A. La référence synthétique [measurements.svg](../test/fixtures/ng/measurements.svg) contient une page de 100 × 60 mm, un contour, deux perçages de diamètre 6 mm à 20 mm d’entraxe, un calque masqué et une référence absente.

## Importer à l’échelle

1. Dans l’éditeur CNC puis laser, ouvrir la référence. Vérifier la page, l’origine du `viewBox`, les noms **Perçages** et **Brouillon**, l’exclusion du brouillon et le signalement de `#missing`. Annuler puis contrôler la liste des modèles et l’historique.
2. Relancer l’import. Pour conserver l’échelle, laisser les deux champs de correction vides. Pour doubler une cote de 10 mm, saisir 10 dans **Lue** et 20 dans **Réelle**. L’aperçu indique 200 × 120 mm. Le choix d’ancrage aligne la page sur la zone de travail. En mode rotatif le choix initial est le milieu du bord inférieur.
3. Essayer 100 et 400 sur une zone de 320 × 350 mm. Le bouton d’import reste désactivé tant que l’opérateur n’a pas confirmé le dépassement. Changer la cote retire la confirmation. Une taille manquante ou invalide et une géométrie qui déborde de la page nécessitent aussi une confirmation. Celle-ci valide la taille d’import, sans garantir que le travail sera réalisable.
4. Sans correction, importer [plate.svg](../test/fixtures/ng/plate.svg). Attendre 25,4 × 10 mm, y compris en rotatif. En laser, contrôler également la séparation des couleurs. Enregistrer des copies des deux projets, les rouvrir puis comparer les dimensions, positions, couleurs et identifiants.

Le serveur convertit les nouveaux SVG de l’éditeur une seule fois. La copie de travail conserve les identifiants, styles et groupes visibles. Son `viewBox` est en millimètres. Un groupe applique la transformation du repère source, puis les transformations imbriquées sont lues par le parseur habituel. Le dialogue fixe la transformation du modèle, ce qui évite l’ancien agrandissement des petits dessins. Les projets déjà enregistrés et les SVG internes ne repassent pas par ce dialogue.

Les longueurs absolues admises sont les unités CSS `px`, `in`, `mm`, `cm`, `q`, `pt` et `pc`. En l’absence de dimensions et de `viewBox`, la proposition est de 300 × 150 pixels CSS. Les copies locales de primitives vectorielles sont résolues. Les images, liens externes et références vers des groupes ou symboles complexes sont signalés et écartés. Le masquage prend en charge les attributs de présentation, le style en ligne et les classes simples. Une feuille de style complexe, un masque ou un découpage SVG exige une vérification du dessin et des parcours.

## Mesurer sans créer de parcours

1. Cliquer sur **Mesurer**, puis approcher le premier centre. Le point orange indique l’accrochage. Un clic affiche le rayon et le diamètre. Un second clic sur l’autre centre indique l’entraxe et les écarts signés en millimètres. Essayer plusieurs niveaux de zoom et tenir Maj pour viser librement.
2. Cliquer sur **Garder la cote**, puis masquer et réafficher le calque d’annotation. Essayer Annuler puis Rétablir. Fermer l’outil par Échap. Déplacer, retourner et faire pivoter le dessin. La cote suit les objets. Sélectionner trois points donne l’angle au deuxième point.
3. Étirer le dessin sur X uniquement. Le cercle devient une ellipse sans diamètre unique. Supprimer l’objet coté, contrôler l’avertissement de référence absente puis annuler la suppression.
4. Enregistrer et rouvrir une copie avec les cotes. Comparer les commandes des exports locaux avant et après ajout des annotations en excluant les métadonnées variables. Ne transmettre aucun fichier à une machine.

Le champ facultatif `annotations` du projet contient la visibilité du calque et les références aux points. Les positions libres restent fixes dans le repère du travail. Le champ `snapGeometry` décrit les tracés importés dans les coordonnées locales du modèle. Les deux champs sont exclus des données transmises aux parcours. Les anciens SVG sans cette géométrie conservent leurs dimensions d’encombrement. Un nouvel import est nécessaire pour accrocher les perçages internes.

La mesure des cercles et ellipses SVG repose sur deux vecteurs de rayon transformés. Les courbes discrétisées sont marquées ≈ et les longueurs sont arrondies uniquement à l’affichage. Pour les fichiers denses, la collecte s’arrête à 50 000 sommets par import ou couleur et signale les points indisponibles. L’intersection est recherchée parmi les 64 premiers segments proches du pointeur. Ces limites ne retirent aucune géométrie des parcours.

## Contrôles effectués hors machine

Linux, Node 20.19.6, Electron 15.5.7. Les quatre suites ciblées totalisent 197 assertions réussies.

```bash
./node_modules/.bin/tape -r @babel/register test/measurements.js test/svgPhysical.js test/svgParser.js test/drawingLayers.js
```

- Les essais 04A couvrent notamment les 96 px à 25,4 mm, les unités physiques, l’alignement du `viewBox`, les groupes imbriqués, la rotation, la symétrie, les cas ambigus et la relecture des deux copies SVG de 100 mm.
- Les essais 03E contrôlent la diagonale 30 × 40 → 50 mm, les angles de 45° et 90°, les projections, les intersections, l’entraxe à quatre zooms, l’étirement, le retrait du modèle, les références restaurées depuis JSON et l’historique. Les données de travail obtenues par `ToolPath.getSelectModelsAndToolPathInfo` sont identiques avec et sans annotations pour les deux ateliers.
- Les captures proviennent des composants réels dans une fenêtre Electron isolée de 1 100 × 650 px. Le dessin témoin est le même SVG affiché avant activation des composants. Les actions Redux et la surface de dessin sont simulées. En CNC français et laser anglais, la recette a vérifié l’annulation du dialogue, la correction avec confirmation de dépassement, les clics sur les deux centres et la persistance de la cote à la fermeture de l’outil. Le scénario d’alerte combine une taille ambiguë simulée et la correction à 400 mm.

| Dessin témoin | Bilan de l’import | Confirmation requise |
| --- | --- | --- |
| ![Dessin avant activation](media/dessin/temoin-cnc.png) | ![Contrôle de la page SVG](media/dessin/04A-cnc.png) | ![Correction et dépassement](media/dessin/04A-alerte-cnc.png) |

| Cote conservée en CNC | Cote conservée en laser |
| --- | --- |
| ![Entraxe de 20 mm](media/dessin/03E-cnc.png) | ![Center distance](media/dessin/03E-laser.png) |

### Vérifications encore ouvertes

La recette intégrale dans l’application Windows reste à faire, en particulier le dépôt de fichier, le mode rotatif, le positionnement du panneau dans la fenêtre complète, l’ouverture d’une archive historique, la réouverture des archives CNC et laser et la comparaison finale des commandes exportées. Les contrôles isolés ne valident ni la machine ni le micrologiciel.

### Contrôle global et transport des fichiers

La commande `bash scripts/verify.sh full` valide les 39 tests Python, la compilation de la plateforme et les 851 assertions Tape du premier passage. ESLint et Stylint terminent sans erreur. Après ajout des cinq contrôles de décalage, symétrie, visibilité, dimensions invalides et alignement, `npm test` valide les 856 assertions.

Un passage complémentaire des 82 assertions de dessin a intercalé `zipFolder` et `unzipFile` du serveur entre l’écriture et la relecture. Le témoin CNC embarque les cotes et le SVG, le témoin laser embarque le bilan et les deux SVG initial et normalisé. Les contenus JSON et les fichiers extraits sont identiques aux entrées. Ce contrôle du format d’archive est indépendant du dialogue d’ouverture dans l’application complète. Les critères sont cochés au niveau des composants et des données transmises aux générateurs.
