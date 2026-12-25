# Essai Windows x64 hors machine

Ce paquet temporaire de Luban NG est **non signé**. Prévoir une VM Windows x64 jetable, hors atelier, sans port série transmis, sans réseau vers une Snapmaker et sans profil de production. Les exemples et les polices optionnelles de Luban ne sont pas redistribués dans ce paquet. Ne pas ignorer les protections du poste.

1. Télécharger le ZIP du run GitHub Actions et le décompresser dans un répertoire neuf. Vérifier la révision Git de `installer.json` sur GitHub puis comparer le SHA-256 du **fichier EXE** au journal « Installer, contrôler et désinstaller » de ce run et au fichier `SHA256SUMS`. La somme de l’archive complète est différente. Dans PowerShell, depuis le répertoire extrait, exécuter les contrôles ci-dessous. Arrêter en cas de différence.
2. Prendre un instantané de la VM. Relever les dossiers Luban existants dans AppData et leurs associations de fichiers. Le compte d’essai doit être vierge pour Luban NG. Installer pour cet utilisateur. Lancer Luban NG depuis le menu Démarrer et vérifier son nom et son profil distinct. Rester hors connexion machine.
3. Depuis Fichier → Ouvrir, utiliser successivement les fichiers de `projects`. En laser, vérifier la plaque SVG à plat, puis le DXF sur cylindre de diamètre 40 mm. En CNC, vérifier le relief PNG de trois colonnes à plat puis sur cylindre de diamètre 40 mm. Les modèles synthétiques sont volontairement minuscules. Zoomer pour vérifier les contours et le relief. Vérifier le mode, la tête, la visibilité et l’absence de parcours. Enregistrer chaque projet sous un nouveau nom, fermer, relancer et rouvrir cette copie. Ne lancer ni génération, ni envoi, ni mouvement.
4. Désinstaller et comparer les profils tiers, associations et raccourcis à l’état initial. Noter le SHA, la version Windows, le résultat de chaque ouverture, toute intervention requise et les écarts. Restaurer l’instantané.

```powershell
$info = Get-Content -Raw ./installer.json | ConvertFrom-Json
$exe = Join-Path $PWD $info.filename
if ((Get-FileHash -LiteralPath $exe -Algorithm SHA256).Hash -ne $info.sha256) { throw 'Empreinte différente' }
if ((Get-AuthenticodeSignature -LiteralPath $exe).Status -ne 'NotSigned') { throw 'Signature inattendue' }
$info
```

La CI teste les quatre archives via les fonctions serveur, installe et désinstalle le paquet puis contrôle ses modules dans le runtime Electron. L’ouverture graphique et l’enregistrement par le testeur font l’objet d’une recette distincte. Les archives sont des projets de géométrie issus du corpus 00B. Elles ne contiennent ni G-code ni réglages d’usinage prêts à l’emploi.

## Reconstituer la compilation

Partir du commit indiqué dans `source/REVISIONS.txt` sur GitHub. Cloner avec les sous-modules aux révisions indiquées, suivre `source/Environment-Windows.md` et le workflow `.github/workflows/ng-foundations.yml` du commit. Utiliser Git Bash, Node 20.19.6, npm 9.9.4, Python 3.12 et les outils C++ de Visual Studio 2022. La copie de sources jointe écarte les fontes Interstate utilisées par un test historique, les WOFF de démonstration et la bibliothèque d’exemples. Les sources Git référencées sont la référence pour rejouer la suite historique.

```bash
git submodule update --init --recursive
python -m pip install 'setuptools<81'
npm ci --no-fund --no-audit
npm run build:platform
python -B scripts/doctor.py
NG_SAMPLE_DIR=.luban-ng/ci/test/projects npm test
npm run lint
npm run build
python scripts/delivery.py prepare
PATH="$PWD/node_modules/.bin:$PATH" CSC_IDENTITY_AUTO_DISCOVERY=false bash build/electron-builder.sh --win --x64
python scripts/delivery.py collect
```

La préparation retire les ressources facultatives du seul répertoire de compilation. Les dépendances de production font l’objet d’une nouvelle résolution npm par le script historique. Le verrou réellement utilisé se trouve dans `runtime`, celui du développement dans `build`. Les fichiers de notices et les références servent à la revue. Les entrées `review`, les modules natifs et les droits des ressources demandent une vérification avant toute diffusion publique. La compilation ne garantit pas un binaire identique octet pour octet.
