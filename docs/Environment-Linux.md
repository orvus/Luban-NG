# WSL 2 et Linux

La référence de construction Linux est le [workflow de livraison](../.github/workflows/build-on-create-release.yml). Utiliser un terminal Bash et une copie de travail sur le système de fichiers Linux. Sous WSL, conserver ce clone sous `$HOME` et garder le clone Windows distinct.

## Préparer le terminal

Installer pour la distribution cible Git, Node 20, npm 9, Python 3.12 avec pip et venv, une chaîne C++ avec make et les en-têtes Fontconfig. Sous Debian ou Ubuntu, les paquets de base pour la compilation comprennent `build-essential`, `python3-venv` et `libfontconfig1-dev`. Les bibliothèques nécessaires au chargement du binaire Electron, notamment GTK 3 et NSS, dépendent de la distribution. Les outils de création de paquets RPM ne sont pas requis pour ouvrir l’éditeur.

```bash
type -a git bash node npm python3
node -p "process.platform + ' ' + process.arch"
npm --version
python3 -c "import sys, venv; print(sys.executable, sys.version)"
c++ -print-file-name=libfontconfig.so
git clone https://github.com/orvus/Luban-NG.git "$HOME/Luban NG Linux"
cd "$HOME/Luban NG Linux"
```

Node doit renvoyer `linux` et l’architecture du système cible. Écarter les installations Windows accessibles via `/mnt/c/`. La reconstruction utilise `build/.gyp-python/bin/`. Un environnement Python provenant de `Scripts/python.exe` ou un répertoire de dépendances Windows nécessite un nouveau clone Linux.

## Vérifier la session graphique

Pour afficher Electron sous WSL, disposer de WSLg ou d’un affichage Linux opérationnel. Vérifier `DISPLAY` ou `WAYLAND_DISPLAY`. Le diagnostic en mode Node peut s’exécuter sans fenêtre, sous réserve de disposer des bibliothèques système requises par le binaire Electron. Un chargement réussi ne valide ni le rendu, ni le démarrage Windows.

Poursuivre avec [le guide commun](Development.md#préparer-chaque-clone). Conserver le système et le noyau dans le bilan afin de distinguer Linux natif et WSL.
