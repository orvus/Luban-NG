# 01E · Grille de l’aperçu CNC vectoriel

## Diagnostic et portée

La [PR nº 5 de CodingJaw](https://github.com/JPaulMora/Luban-Next/pull/5) était ouverte lors du contrôle le 25 décembre 2026, à la révision [ea56caf](https://github.com/JPaulMora/Luban-Next/commit/ea56cafe344bcee742e7306eaf2140f679777e5c). Son auteur annonce un passage de 104 160 225 à 815 055 points au pas de 0,1 mm et un dépassement de 2 Gio avant correction. Les mesures locales ci-dessous ont été réalisées indépendamment, sans provoquer une saturation mémoire.

La base NG [6c4e1f9](https://github.com/orvus/Luban-NG/commit/6c4e1f9e94d6db14060511f33cc5cf7f91cd5f60) conserve les sommets en unités de la `viewBox`. Un SVG de 100 × 80,634 mm dont le rectangle va de (0, 0) à (1136, 916) arrive au générateur avec une largeur déclarée de 100 mm et un dernier X à 1136. Le facteur historique de 100 / 100 conserve cette abscisse et la grille la traite comme 1136 mm.

[Le calcul d’aperçu](../src/server/lib/ToolPathGenerator/cncPreviewGrid.js) utilise les rapports 100 / 1136 et 80,634 / 916 avant rotation. La dimension cible reste celle du modèle. Après une normalisation antérieure des coordonnées et de la boîte, ces rapports valent déjà 1 pour le témoin. En l’absence de boîte, les dimensions déclarées fournissent le repère. Une boîte explicite dégénérée provoque une erreur. Le lecteur SVG, le générateur de trajectoires, le pas et l’origine du projet sont inchangés.

Le [worker](../src/server/services/task-manager/workers/generateViewPath.js) partage une réserve de 16 777 216 points entre les grilles vectorielles d’une même demande. Ce plafond logiciel laisse entrer un carré de 400 mm à 10 échantillons par millimètre avec une petite marge d’outil. Une ligne ou une colonne est aussi limitée à 65 536 échantillons. Le décompte inclut les deux extrémités et la seconde grille du rotatif. Les entrées invalides ou trop grandes produisent un diagnostic de taille bornée avant l’allocation des lignes. Le traitement ne réduit jamais la résolution. Un gros projet légitime peut dépasser ce plafond. Il ne garantit pas la disponibilité de mémoire sur tous les postes.

## Mesures locales

Linux, Node 20.19.6, npm 9.9.4. Deux rectangles fermés synthétiques de 100 × 80,634 mm, avec `viewBox="0 0 1136 916"` et `viewBox="0 0 100 80.634"`. Fraise cylindrique fictive de 0,4 mm à 180°, profondeur 0,2 mm, brut de 5 mm, diamètre rotatif simulé de 32 mm, origine XY centrée. Aucune commande n’a été transmise à une machine.

Sur la base antérieure, une sonde locale remplace la création de `viewPaths` par un retour de largeur et hauteur juste avant la première ligne. Le cas agrandi demande 11 365 × 9 165, soit **104 160 225 points**. Le témoin en millimètres demande 1 005 × 811, soit **815 055 points**. Le quart de tour permute les deux axes. La sonde a arrêté les huit cas avant allocation. Le pic mémoire de la PR n’a donc pas été reproduit.

Après correction, les deux dessins donnent exactement la même grille intermédiaire de 815 055 points. L’outil ajoute 0,2 mm de chaque côté. Le pas de 0,1 mm donne une largeur de 100,4 mm et une hauteur de 81,0 mm par arrondi au plus proche. Les deux extrémités sont comptées dans les échantillons.

| Mode et angle | Étendue XY de l’aperçu (mm) | Points renvoyés | Variation du tas JS, boîte 1136 puis 100 (Mio) |
| --- | --- | ---: | ---: |
| À plat, 0° | 100,4 × 81,0 | 815 055 | 72,8 et 73,3 |
| À plat, 90° | 81,0 × 100,4 | 815 055 | 68,4 et 71,7 |
| Rotatif, 0° | 100,4 × 81,0 | 815 866 | 151,1 et 148,0 |
| Rotatif, 90° | 81,0 × 100,4 | 1 011 030 | 166,6 et 168,8 |

Le rendu rotatif couvre le tour complet de 32π mm, soit 1 006 échantillons par ligne extrémité incluse. Le million de points visé concerne la grille à plat. Les chiffres mémoire mesurent la différence de `process.memoryUsage().heapUsed` entre l’appel et le retour, avec ramasse-miettes demandé avant chaque cas sous `node --expose-gc`. Ce sont des observations du banc local. Le maximum de mémoire résidente observé aux retours atteint 481 Mio dans la série corrigée. Le banc n’inclut ni la sérialisation des grilles ni le rendu du client Electron.

## Comparaison des trajectoires

Le flux applicatif de `generateToolPath.ts` appelle LunarTPP via `call-engine`, puis `generateGcode.js` passe les mouvements à `GcodeGenerator.parseAsCNC`. Le banc local a lancé le binaire Linux fourni par `@snapmaker/snapmaker-lunar` avec `slicecnc`, les mêmes huit SVG et réglages, puis le convertisseur CNC. Les huit JSON et les huit listes de commandes sont identiques octet par octet avant et après. Les deux échelles SVG donnent aussi les mêmes commandes pour chaque orientation et mode. Les sorties comptent 18 lignes à plat et 19 en rotatif, y compris les commentaires. Les mouvements à plat à 0° vont de −50 à +50 mm en X et de −40,32 à +40,32 mm en Y à la précision du G-code.

Le générateur historique JavaScript `generateToolPathObj` reste distinct du chemin LunarTPP. Ses résultats ont également été comparés avant et après, sans changement. Sur la boîte 1136 ce chemin ancien conserve son échelle historique. Il ne sert pas de référence de dimension physique pour le mouvement réel.

## Test reproductible

```bash
./node_modules/.bin/tape -r @babel/register test/cncPreviewGrid.js
```

[Les 82 assertions ciblées](../test/cncPreviewGrid.js) passent. Le test intercepte la demande de points avant la première ligne, contrôle les deux angles, le rotatif, le décalage d’origine de la boîte, son absence et les valeurs invalides. Il compare les données complètes à échelle réduite pour limiter la mémoire des tests courants, puis alloue réellement le cas demandé à plat. Une comparaison des mouvements du générateur JavaScript entoure l’aperçu. Les huit rendus en taille réelle et le binaire LunarTPP relèvent de la recette locale complémentaire.

Les archives de projet historiques, les configurations Windows et les dégagements physiques restent hors de cette mesure. Aucun lecteur partagé, réglage enregistré, échange série ou transmission de fichier n’est modifié.

## Contrôle global de la branche 01B et 01E

Sur Linux x64, Node 20.19.6, `bash scripts/verify.sh full` valide les 39 tests Python, la compilation de la plateforme et les 950 assertions Tape. ESLint et Stylint terminent sans erreur, avec des avertissements. La revue des changements est indépendante de la mise en service d’une machine.
