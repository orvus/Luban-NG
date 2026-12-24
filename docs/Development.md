# Développer Luban NG

## Établir la référence

Le [catalogue](tasks/README.md) et ses outils fonctionnent sous Linux et WSL avec Bash, Git et Python 3.11+. Pour l’application, la chaîne Windows héritée de Luban Next emploie Node 20, npm 9, Python 3.12, Git Bash et les outils de compilation natifs. C’est le point de départ à reproduire dans la fiche 00A. Les modules natifs sont spécifiques au système. Conserver un clone Windows et un clone WSL si les deux sont utilisés.

Dans un répertoire de travail neuf et isolé, sans connexion à une machine, préparer la copie de confiance. La redirection HTTPS des trois sous-modules s’applique uniquement à cette commande.

```bash
git clone https://github.com/orvus/Luban-NG.git
cd Luban-NG
git switch -c feat/00a-environnement
git -c url.https://github.com/.insteadOf=git@github.com: submodule update --init --recursive
git submodule status --recursive
bash scripts/verify.sh core
```

Examiner les scripts avant installation. L’installation utilise le réseau, reconstruit les modules natifs et peut nettoyer les dossiers générés `dist` et `output`. Conserver les données de travail ailleurs. Inspecter une éventuelle modification de `package-lock.json` avant tout commit.

```bash
npm install
bash scripts/verify.sh prerequisites
bash scripts/verify.sh full
npm run dev
```

La commande de développement lance le serveur et l’interface Electron. Utiliser un profil temporaire, des transports simulés et des ports locaux libres. Ne pas connecter de matériel durant les tests des agents. Voir les indications amont pour [Windows](Environment-Windows.md) et [Linux](Environment-Linux.md).

## Construction

Dans une copie préparée pour le système cible, `npm run build` compile le logiciel. Sous Windows x64, poursuivre avec `npm run build:win-x64` pour produire le paquet dans `output/`. Les scripts lancés depuis Git Bash nécessitent le compilateur Windows. Relever le commit, les versions et les éventuels écarts. La construction de l’application ne fait pas partie du mode `core`.

Ne pas utiliser les workflows de publication hérités pour les essais. Certains chemins de mise à jour et de publication pointent encore vers l’amont. Les tâches 00C et 00D couvrent leur adaptation et les tests de coexistence.

## Comparer avec l’amont

Un clone neuf peut suivre les deux sources en lecture. Vérifier les noms existants avec `git remote -v` avant de les ajouter.

```bash
git remote add upstream https://github.com/JPaulMora/Luban-Next.git
git remote add snapmaker https://github.com/Snapmaker/Luban.git
git fetch upstream main
git log --oneline HEAD..upstream/main
```

Examiner les différences par correctif, noter les auteurs et comparer les sorties sur le même projet. Aucune fusion n’est automatique.

### Dependency upgrades

Open items are tracked in [upgrades.md](upgrades.md).
