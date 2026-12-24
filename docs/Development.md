# Développer Luban NG

## Choisir un environnement

Utiliser un clone de confiance pour chaque système, à la même révision Git. Commencer par [Windows et Git Bash](Environment-Windows.md) ou [WSL et Linux](Environment-Linux.md). Ne jamais partager `node_modules/`, `build/.gyp-python/`, `packages/luban-platform/dist/`, `dist/` ou `output/` entre les deux environnements.

| Élément | Référence de reproduction | Contrôle |
| --- | --- | --- |
| Node et npm | Node 20 et npm 9 dans le workflow de livraison de Luban Next | Le manifeste accepte Node à partir de 16. Le workflow historique de PR utilisait Node 16. Un écart à la référence est signalé séparément. |
| Python | Python 3.12 avec venv et pip | Les routines NG utilisent Python 3.11 ou plus récent. La chaîne amont de livraison utilise aussi setuptools inférieur à 81. |
| Compilation | Outils C++ Windows ou C++ avec make et Fontconfig sous Linux | Le script de reconstruction choisit un interpréteur local et installe setuptools dans un environnement séparé. |
| Electron | Version exacte de `devDependencies.electron`, initialement 15.5.7 | La sonde relève la version de Node et l’ABI du binaire Electron réellement exécuté. |

Ces versions décrivent la référence historique de compilation. Pour tout essai, isoler le poste des équipements physiques et ne pas ouvrir de projets non fiables.

## Préparer chaque clone

Choisir la même révision de Luban NG dans les deux copies. Depuis la racine, relever le commit et initialiser les trois sous-modules à leurs révisions enregistrées. Les options Git ne s’appliquent qu’à cette commande. La conservation des fins de ligne LF doit être définie dès la première extraction des sous-modules, qui ont leurs propres attributs. Une conversion automatique en CRLF sous Windows ferait échouer ESLint sur les sources amont. Utiliser un clone propre pour reproduire ce contrôle sans écraser un travail local.

```bash
git rev-parse HEAD
git -c core.autocrlf=false -c url.https://github.com/.insteadOf=git@github.com: submodule update --init --recursive
git submodule status --recursive
python3 -B scripts/doctor.py
```

Avant l’installation, l’absence du binaire Electron et de la sortie de compilation de la plateforme est normale. Le diagnostic utilise les références Git du commit courant. Les valeurs suivantes permettent de contrôler la base NG initiale `7e24226`.

| Sous-module | Révision de référence |
| --- | --- |
| `packages/luban-print-settings` | `84e599e68e7df32678ed165fb12abcb91bd62f77` |
| `packages/luban-print-settings-docs` | `9104b498130e10e64df15460a6ac3d3f11c1f00f` |
| `resources/luban-case-library` | `3e9ee4d3941556c1e177bd49bce437e254a684d0` |

### Installer et compiler

Avec Python 3.12, préparer `setuptools` **avant** la première compilation de `font-scanner` par npm. Le script de reconstruction Electron intervient plus tard. Depuis Git Bash ou Bash, dans le clone propre, préparer un environnement isolé pour les deux étapes. Si seule la commande `python` est disponible, la substituer à `python3`.

```bash
python3 -m venv build/.gyp-python
if [ -f build/.gyp-python/Scripts/python.exe ]; then
    export npm_config_python="$(cygpath -w "$PWD/build/.gyp-python/Scripts/python.exe")"
    build/.gyp-python/Scripts/python.exe -m pip install 'setuptools<81'
else
    export npm_config_python="$PWD/build/.gyp-python/bin/python"
    "$npm_config_python" -m pip install 'setuptools<81'
fi
```

Examiner les scripts avant installation. `npm ci` accède au réseau, synchronise les manifestes, reconstruit les modules natifs et peut effacer les sorties de construction. Conserver les données de travail ailleurs. Arrêter la séquence à la première erreur et conserver son message.

```bash
npm ci --no-fund --no-audit
npm run build:platform
python3 -B scripts/doctor.py
bash scripts/verify.sh prerequisites
bash scripts/verify.sh full
git status --short
```

En cas d’erreur d’ABI, vérifier la cible et l’architecture du clone puis relancer `npm run electron-rebuild` et la sonde. Cette reconstruction peut télécharger des en-têtes. Si la création du premier environnement Python a échoué, vérifier l’installation de venv et de setuptools dans le répertoire indiqué par [electron-rebuild.sh](../build/electron-rebuild.sh). Ne pas confondre une erreur de chargement d’une bibliothèque système avec une incompatibilité d’ABI.

### Diagnostiquer hors ligne

```bash
python3 -B scripts/doctor.py --json
python3 -B -m unittest discover -s tools/tests -p test_doctor.py -v
```

Le diagnostic ne télécharge rien, ne reconstruit rien et ne modifie aucun réglage. Il interroge les outils locaux, lit les références Git et, si le binaire existe, charge les modules installés dans Electron avec `ELECTRON_RUN_AS_NODE=1`. Il vérifie la sortie CommonJS de `luban-platform`, les binaires de `font-scanner` et de la liaison série C++, puis ouvre et referme uniquement un port en mémoire. Utiliser des dépendances de confiance.

- Le code 0 indique l’absence de blocage détecté. Les écarts de versions et l’absence d’affichage restent visibles.
- Le code 3 indique au moins un blocage. Le champ `first_failure` désigne le premier. Le rapport complet distingue `missing`, `mismatch`, `abi` et les autres erreurs.
- Un sous-module absent se traite par l’initialisation Git. Une mauvaise révision demande d’abord d’examiner les changements locaux du sous-module. Un binaire natif absent ou incompatible demande d’examiner la reconstruction dans le système concerné.

## Démarrer avec un profil vierge et un port factice

Pour une recette manuelle, utiliser une session isolée sans accès aux ports physiques ni au réseau de l’atelier. Après installation, couper les connexions externes en laissant la boucle locale accessible. Les ports de développement sont affichés par la première commande. Vérifier qu’ils sont libres. Depuis le premier terminal, préparer les fichiers, puis laisser le serveur d’interface actif.

```bash
node -p "JSON.stringify(require('./package.json').config)"
npm run build-dev
NODE_OPTIONS=--dns-result-order=ipv4first npm run serve -- --host 127.0.0.1
```

Ouvrir un deuxième terminal à la même racine et compiler les tâches de fond. Attendre la fin de cette compilation et celle de l’interface dans le premier terminal. La préférence IPv4 du serveur de développement permet au proxy local de retrouver le serveur Electron lié à `127.0.0.1`.

```bash
./node_modules/.bin/webpack --config webpack.config.server.worker.development.js --no-watch
```

Dans le deuxième terminal, lancer directement le binaire local.

```bash
./node_modules/.bin/electron scripts/doctor.preview.cjs
```

Le lanceur s’applique au serveur de développement chargé dans ce processus. Il prépare un nouveau répertoire temporaire, affiche son chemin, substitue `SerialPortMock` à la classe de port série et simule une liste vide pour la découverte réseau. Il remplace aussi le canal SACP UDP et neutralise les téléchargements initiaux de police et de cartes caméra, ainsi que le flux d’actualités de l’accueil. Les résolutions de noms externes de Chromium sont désactivées dans cette recette. Ces substitutions ne constituent pas une isolation réseau générale. Le lancement ordinaire `npm run dev` n’active pas cette recette.

1. Vérifier la présence du message annonçant `LUBAN-NG-MOCK`. Ne pas demander de connexion ni de transfert.
2. Sélectionner la famille A350 puis ouvrir un projet CNC 200 W à plat. Vérifier le canevas et le panneau des opérations. Fermer sans envoyer de fichier.
3. Ouvrir un projet laser 10 W et vérifier les mêmes éléments. Conserver une capture de chaque écran avec le système et la révision.
4. Quitter, relancer le binaire et vérifier que le chemin du profil change. Arrêter le serveur d’interface avec Ctrl+C. Supprimer uniquement les profils d’essai identifiés après fermeture.

Consigner séparément pour Windows, WSL et Linux les sorties du diagnostic, le résultat de compilation et les deux écrans réellement ouverts. Les tests utilisent des doubles dans un dossier contenant des espaces. Ils ne valident pas une installation native ou une fenêtre Electron sur un autre système.

## Construction

Dans une copie préparée pour le système cible, `npm run build` compile le logiciel. Sous Windows x64, poursuivre avec `npm run build:win-x64` pour produire le paquet dans `output/`. Les scripts lancés depuis Git Bash nécessitent le compilateur Windows. Relever le commit, les versions et les éventuels écarts. La construction de l’application ne fait pas partie du mode `core`.

Ne pas utiliser les workflows de publication pour les essais. Vérifier la coexistence des profils et les paquets distribuables selon les fiches 00C et 00D.

## Comparer avec l’amont

Un clone neuf peut suivre les deux sources en lecture. Vérifier les noms existants avec `git remote -v` avant de les ajouter.

```bash
git remote add upstream https://github.com/JPaulMora/Luban-Next.git
git remote add snapmaker https://github.com/Snapmaker/Luban.git
git fetch upstream main
git log --oneline HEAD..upstream/main
```

Examiner les différences par correctif, noter les auteurs et comparer les sorties sur le même projet. Aucune fusion n’est automatique.

Le [suivi des mises à niveau](upgrades.md) décrit les évolutions de dépendances envisagées.
