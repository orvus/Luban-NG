# Recette visuelle de l’éditeur

[00G](tasks/00g-automatiser-les-captures-et-la-recette-visuelle-de-lediteur.md) couvre les écrans de Luban NG sur une Snapmaker 2.0 A350 simulée, en français. Le banc pilote le véritable rendu de développement Electron. Il ne valide ni l’installateur ni les commandes machine.

## Reproduire la comparaison

Préparer les [dépendances de développement](Development.md) dans une copie isolée sans périphériques, avec Git, Node 20 et une session graphique. Réserver les ports locaux 18080 et 18000. Prévoir un écran de 1 600 × 1 000 ou plus pour inclure les bordures. Fermer tout serveur de développement existant. Depuis la racine, sur la révision de référence, exécuter les commandes suivantes.

```bash
npm run build:platform
npm run build-dev
./node_modules/.bin/webpack --config webpack.config.server.worker.development.js --no-watch
node scripts/visual/run.cjs --software --out ../recette-avant
```

Sur la révision à vérifier, reproduire les trois étapes de compilation et utiliser la même configuration graphique. Conserver les rapports hors de `output` et de `dist`, que le build de développement nettoie.

```bash
node scripts/visual/run.cjs --software --out ../recette-apres --baseline ../recette-avant
```

Sous Linux sans écran, préfixer les deux commandes de recette par `xvfb-run -a -s "-screen 0 1600x1000x24"`. Si le bac à sable interdit les sockets locales du verrou d’instance Electron, ajouter `--mock-lock` uniquement sur le banc Linux isolé. Ce réglage figure au rapport. Pour éprouver le rendu natif, omettre `--software` lors des **deux** exécutions. Le rapport enregistre le rendu demandé et l’état GPU remonté par Chromium. Une demande de rendu natif peut aboutir à un rendu logiciel.

Le dossier de sortie doit être neuf. Examiner `rapport.md`, les captures PNG et les différences en magenta. `report.json` associe l’inventaire au commit Git, à la plateforme, à Electron, au mode et à l’état GPU. Le suffixe `-dirty` signale des changements suivis non validés. Une référence publiée doit provenir d’un arbre propre. Après revue, choisir explicitement un autre dossier de référence. Le banc n’écrit jamais dans la référence.

## Parcours

Le [profil](../scripts/visual/profile.cjs) réutilise le [transport factice](../scripts/doctor.preview.cjs). Il initialise le laser 10 W et la CNC 200 W dans un dossier temporaire. Le serveur webpack écoute sur la boucle locale et ajoute le pilote à son bundle en mémoire uniquement. Le banc bloque les vues distantes. Ne partager que les captures et rapports, sans profil, journal ou identifiant de session.

Chaque cas de [00B](../test/fixtures/ng/projects.json) fournit sa tête et son mode. Pour comparer le même objet dans les quatre éditeurs, le pilote importe les deux contours de [plate.svg](../test/fixtures/ng/plate.svg) ramenés à une seule couleur, sans assistant de séparation. Les coordonnées et la production du G-code sont contrôlées séparément par le corpus. Le zoom du navigateur et l’échelle de l’écran valent 1. Chaque vue est capturée à 1 440 × 900 puis à 1 024 × 720 pixels.

| Vue | Manipulation et point de contrôle |
|---|---|
| `setup` | Ouvrir le travail à plat ou sur cylindre. Vérifier les boutons et confirmer par Espace. |
| `error` | Tenter d’importer un STL factice refusé en laser rotatif. Capturer l’erreur et fermer par Espace. |
| `process` | Importer le SVG, préparer un parcours laser ou deux parcours CNC. Vérifier les fraises simulées de 3 puis 1 mm, le décalage Z et [l’avertissement du mode rotatif](media/00g/00g-rotatif-cnc.png) où la saisie est désactivée. |
| `resume` et `restored` | Enregistrer l’environnement, recharger l’accueil et activer la reprise par Espace. Retrouver l’objet, son mode et le nombre d’opérations. Ce test recharge le moteur de rendu en conservant le serveur local. |
| `reopened` | Réouvrir l’archive native `.snaplzr` ou `.snapcnc` produite par le serveur. Vérifier le fichier actif, l’objet et les parcours. |

Les opérations sont ajoutées au groupe de parcours de l’éditeur. Aucun calcul de trajectoire, export de G-code ou départ de travail n’est demandé. La simulation de changement de fraise couvre l’affichage de la transition, sans valider la pause matérielle.

## Lecture des résultats

Les contrôles DOM portent sur les commandes et alertes du tableau. Ils signalent absence, transparence, débordement, recouvrement, troncature du texte et état incorrect de la saisie du décalage. Un pixel CSS de marge absorbe l’arrondi entre mesures entières et dimensions fractionnaires. La comparaison des captures couvre aussi le reste de l’écran.

Aucune zone n’est masquée. Les barres de chargement, animations des modales et mises à jour de la grille sont transitoires. Le pilote attend l’état de l’éditeur, les polices et deux trames avant stabilisation. La différence d’un canal RGBA doit dépasser 16 niveaux sur 255 pour compter, ce qui filtre les faibles variations d’anticrénelage. Un écart supérieur à 0,1 % des pixels échoue. Chaque écart non nul a son image de différence, même sous le seuil. Au-dessus du seuil, vérifier le changement voulu et les autres zones avant de retenir une nouvelle référence.

Un échec de scénario, une référence incompatible, une dimension inattendue ou une anomalie des contrôles donne un code de sortie non nul. Les images déjà écrites restent disponibles. Les tests isolés se lancent avec `./node_modules/.bin/tape -r @babel/register test/ngVisual.js`.

## Exemple de revue en fenêtre étroite

Captures du rendu logiciel sous Linux à 1 024 × 720. La référence utilise les traductions françaises de la révision `bafc738c67c3`, avec le pilote et le correctif de reprise locaux. Les captures suivantes intègrent les traductions corrigées.

| Scénario | Avant | Après |
|---|---|---|
| `laser-rotary / error` | [Import refusé](media/00g/00g-import-avant.png) | [Erreur en français](media/00g/00g-import-apres.png) |
| `cnc-flat / process` | [Fraises](media/00g/00g-fraise-avant.png) | [Fraises et décalage Z en français](media/00g/00g-fraise-apres.png) |

La recette a révélé deux obstacles à la reprise. Chromium ignore le corps d’une requête GET. Le client transmet donc le type de tête dans la requête et le serveur accepte aussi l’ancien corps, après vérification de la tête. L’API de restauration accepte les sessions CNC et laser dépourvues de préréglages d’impression. Ces deux changements ont des tests de régression dans [ngVisual.js](../test/ngVisual.js).

La présence de barres de défilement dans la petite fenêtre reste visible, notamment pour accéder aux options inférieures. Cette recette ciblée ne garantit pas la visibilité de chaque commande de l’application. Les interactions avec des objets verrouillés, l’annulation et le rétablissement des éditions, la reprise après arrêt complet du processus et le rendu GPU sur Windows restent à vérifier séparément.

**Point à examiner.** Lors de [la reprise CNC à plat](media/00g/00g-reprise-cnc.png), l’application signale en anglais une remise à l’échelle de l’objet. La présence de l’objet et des deux parcours ne garantit donc pas la conservation des cotes. La capture conserve ce message transitoire pour la revue. Les comparaisons peuvent signaler une différence s’il disparaît entre deux captures.

## Mesures complémentaires sur la révision ad2ae3f

Deux passages sous Electron 15.5.7, en français et rendu logiciel Linux, ont couvert les quatre projets à 1 440 × 900 et 1 024 × 720. La référence locale, avant commit, était identifiée par `bafc738c67c3-dirty`. La comparaison avec [ad2ae3f](https://github.com/orvus/Luban-NG/commit/ad2ae3ff9151e760546d3a83585b843a83803412) utilise une copie du pilote qui relève aussi les dimensions dans le magasin de l’éditeur. Aucun changement de référence.

Les 42 contrôles de présence et de lisibilité ciblés passent. Le comparateur d’images a renvoyé le code 1. Sur 41 vues, aucun pixel ne dépasse le seuil par canal. Sur la vue de traitement CNC rotative à 1 440 × 900, 30 552 pixels le dépassent, soit environ 2,36 % de la vue. La colonne droite se décale horizontalement. L’avertissement du mode rotatif et les deux outils restent visibles. Le déclencheur du décalage reste à isoler. Voir [les mesures](media/00g/mesures.md), [la référence](media/00g/rotatif-reference.png), [la seconde capture](media/00g/rotatif-controle.png) et [l’écart](media/00g/rotatif-ecart.png).

### Dimensions du SVG

Pour reproduire, ouvrir un nouveau projet par atelier et par mode, valider le brut proposé et importer `plate.svg` du corpus 00B après remplacement de la couleur rouge par la couleur bleue du premier contour. Lire `sourceWidth`, `sourceHeight` et les propriétés `transformation.width` et `transformation.height` du premier modèle. Relever aussi `coordinateSize` et `projectFileOversize`. Répéter après reprise puis ouverture du fichier natif.

| Atelier | Source en mm | Après import en mm | Après reprise | Après réouverture |
| --- | --- | --- | --- | --- |
| Laser et CNC à plat | 25,4 × 10 | 30 × 11,811 | Identique à l’import | Identique à l’import |
| Laser et CNC en rotatif | 25,4 × 10 | 90 × 35,433 | Identique à l’import | Identique à l’import |

Dans les quatre cas, l’identifiant du modèle, la position X/Y, la rotation Z et les échelles X/Y sont également restés identiques entre ces trois étapes. Le changement de largeur se produit dès l’import. La fonction `sizeModel` de [l’éditeur](../src/app/flux/editor/index.ts) relève les petites dimensions à un minimum de 30 à plat et de 90 en rotatif pour ce SVG. Ce comportement préexistant est à traiter en [04A](tasks/04a-importer-les-svg-a-leurs-dimensions-reelles.md). Vérifier les cotes dans l’éditeur avant tout usage. Ces mesures concernent les modèles dans le logiciel, sans calcul de trajectoire ni pièce physique.

L’[alerte CNC à plat](media/00g/00g-reprise-cnc.png) résulte d’une autre comparaison. Dans cet essai, la zone `coordinateSize` de départ vaut 400 × 400 × 10. À la reprise, le [chargement du projet](../src/app/flux/project/index.ts) la remplace par la taille logicielle courante de 320 × 350 × 325 et active `projectFileOversize`. Le modèle conserve les cotes relevées après import. Les deux autres dimensions des bruts cylindriques sont restées inchangées. Ces valeurs du banc ne représentent pas des courses utiles validées pour un montage réel.
