# Windows 10 ou 11 x64

La référence de construction Windows de Luban Next est le [workflow de livraison](../.github/workflows/build-on-create-release.yml). Elle utilise Node 20, npm 9 et Python 3.12. La procédure historique Node 16 et les anciens outils Windows installés par npm sont écartés. Aucun jeton de registre privé n’est nécessaire au diagnostic.

1. Préparer Git for Windows avec Git Bash, Node et npm pour Windows, Python 3.12 x64 avec `venv` et pip, puis les outils de compilation Visual Studio 2022 avec la charge de travail C++ pour bureau et le SDK Windows. Conserver un environnement de développement distinct de la machine d’atelier.
2. Ouvrir Git Bash dans un répertoire utilisateur local et exécuter les commandes ci-dessous. Le résultat de Node doit indiquer `win32 x64`. Vérifier que Python est le véritable interpréteur Windows et que Bash vient de Git for Windows. Écarter les alias Microsoft Store et les exécutables WSL.
3. Si `cl` est invisible, le diagnostic recherche aussi les outils x86/x64 avec `vswhere`. En cas de doute, lancer Git Bash depuis le terminal développeur x64 de Visual Studio, puis relancer le contrôle.

```bash
type -a git bash node npm python
node -p "process.platform + ' ' + process.arch"
npm --version
python -c "import sys, venv; print(sys.executable, sys.version)"
git clone https://github.com/orvus/Luban-NG.git "$HOME/Luban NG Windows"
cd "$HOME/Luban NG Windows"
```

Suivre ensuite [le guide commun](Development.md#préparer-chaque-clone). Dans Git Bash, employer `python -B scripts/doctor.py` si l’interpréteur est nommé `python`. Le script de vérification Bash demande une vraie commande `python3` disponible dans le PATH. Si seule la commande `python` existe, un environnement virtuel pour les outils avec une commande `python3` ou un lanceur local dans le PATH de Git Bash convient. Un alias interactif n’est pas repris par les scripts non interactifs.

Le répertoire Python de recompilation native attendu sous Windows est `build/.gyp-python/Scripts/`. Si le clone contient déjà `build/.gyp-python/bin/` provenant de Linux, reprendre un clone Windows propre. La copie du répertoire des dépendances de WSL ne constitue pas une installation Windows.
