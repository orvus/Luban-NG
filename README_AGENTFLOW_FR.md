# AgentFlow pour Luban NG

AgentFlow enchaîne la réalisation, les tests et la relecture des [fiches de travail](docs/tasks/README.md). Il laisse les changements dans le dépôt local. La décision de les conserver, de mettre à jour le statut des fiches et de les publier reste manuelle.

## Préparer WSL

Depuis la racine du dépôt, utiliser Python 3.11 ou plus récent, Bash et Git sous Linux ou WSL. Le pilote Python n’a pas de dépendance externe. Pour l’exécution réelle, installer les dépendances de Luban NG et disposer de Codex CLI configuré et connecté dans le même environnement.

**Les contrôles s’exécutent directement sur l’hôte, hors du bac à sable de Codex.** Ils peuvent lancer le code et les dépendances du projet, y compris les modifications de la tentative en cours. Utiliser un environnement jetable de confiance, une branche propre et un dépôt dont les scripts ont été examinés. Isoler cet environnement des fichiers privés, des secrets, des ports série, de l’USB et du réseau de la Snapmaker. N’y connecter aucune machine de fabrication.

```bash
git status --short --branch
git switch -c feat/00a-environnement
python3 tools/agentflow.py --preflight
python3 tools/agentflow.py --queue 00A 00B --dry-run
```

Le précontrôle lit le catalogue et vérifie Git, la branche, les modifications locales, l’exclusion de `.agentflow/`, le script de vérification et les options de `codex exec --help`. Il lance aussi `bash scripts/verify.sh prerequisites` pour contrôler l’environnement. Il ne teste ni l’authentification ni la disponibilité d’un modèle. Le mode `--dry-run` affiche le plan sans lancer ce script, appeler Codex, créer de journal ou exiger une branche de travail.

## Lancer une fiche ou une file

Choisir une commande selon le travail à réaliser. Chaque exécution réelle appelle Codex et peut consommer le quota du compte configuré.

```bash
python3 tools/agentflow.py 00A
python3 tools/agentflow.py --queue 00A 00B --verbose
python3 tools/agentflow.py 00B --with-deps --core-first --max-repairs 1
```

Le plan ordonne les prérequis, retire les fiches terminées et affiche les fiches supplémentaires. Une fiche bloquée arrête la file avant toute écriture. Si un prérequis manque dans la sélection, le préciser dans la file ou employer `--with-deps` après lecture du plan.

| Option | Effet |
| --- | --- |
| `--with-deps` | Inclut les prérequis non terminés qui ne figurent pas dans la sélection initiale. |
| `--core-first` | Exécute la vérification courte avant la complète. Une réussite de la courte seule ne valide aucune fiche. |
| `--max-repairs N` | Autorise de 0 à 10 réparations par fiche, avec 2 par défaut. Le budget est partagé entre tests et revue. |
| `--timeout N` | Fixe la durée maximale de chaque processus de travail, en secondes. La valeur par défaut est 1 800. |
| `--verbose` | Affiche les commandes, les codes de sortie et les chemins des journaux. |
| `--allow-dirty` | Accepte les modifications initiales ordinaires après examen manuel. Elles font partie des différences visibles par Codex. |

## Déroulement

1. AgentFlow prend un verrou local et relève les empreintes des fichiers du moteur, des contrôles, de toutes les fiches, du catalogue et des tests de `tools/tests/`. Les ajouts, suppressions et modifications dans `docs/tasks/` et `tools/tests/` arrêtent la file. Le pilote surveille aussi la branche, le commit de départ et l’index Git.
2. Avant chaque appel au modèle, y compris les réparations et les relectures, AgentFlow exécute `bash scripts/verify.sh prerequisites`. Une session `codex exec` en mode `workspace-write` reçoit le texte initial de la fiche et ses étiquettes. Elle doit suivre les [contrats par domaine](docs/agentflow/contracts.json), fournir les tests ciblés et documenter les changements d’interface par des captures avant et après.
3. Le pilote contrôle les fichiers protégés avant de lancer `bash scripts/verify.sh full`. Avec `--core-first`, il commence par `bash scripts/verify.sh core`. Le script de vérification s’exécute dans le système local. Examiner le dépôt et les scripts avant usage.
4. Si les tests réussissent, une nouvelle session Codex en lecture seule applique la [méthode de revue](docs/agentflow/revue.md). Elle rend un verdict JSON. Seul `approved` sans anomalie permet de passer à la fiche suivante.
5. Un échec de test ou un verdict `changes_requested` déclenche une réparation dans la limite choisie. Chaque réparation repasse les contrôles et la revue. Un échec de `prerequisites` ou un code de sortie 3 du vérificateur arrête immédiatement la file sans réparation. Préparer les dépendances manquantes avant de reprendre. Un verdict `blocked`, absent, illisible ou contradictoire arrête aussi la file, tout comme une erreur de Codex, un délai dépassé ou une modification d’un fichier protégé.

## Examiner le résultat et reprendre

Chaque exécution réelle crée un dossier horodaté sous `.agentflow/`. Le fichier `summary.json` contient la révision de départ, les empreintes des fichiers protégés, l’état de chaque fiche et la dernière étape. Les fichiers `*-code.log`, `*-full.log`, `*-review.log` et `*-verdict.json` permettent de retrouver les résultats de chaque tentative. Les journaux peuvent contenir du code et des données du projet. Les garder privés.

Après un arrêt, consulter le résumé, examiner `git status` et `git diff HEAD`, puis contrôler les nouveaux fichiers. Les modifications restent sur disque, y compris celles d’une tentative interrompue. Le pilote ne restaure rien automatiquement. Après traitement des écarts et mise à jour manuelle des fiches acceptées, vérifier le nouveau plan avec `--dry-run` puis relancer la sélection restante.

Le pilote refuse `main`, `master`, une tête Git détachée, les conflits et les modifications de fichiers sensibles reconnus par leur nom. Avant de commencer et après chaque session, il recherche également les noms sensibles ignorés par Git, dont `.env.local`, même avec `--allow-dirty`. Il ne lit pas leur contenu. Les répertoires générés tels que `node_modules/`, `dist/`, les caches et les journaux locaux sont exclus de cette recherche. Un secret placé dans un fichier de nom ordinaire ou un répertoire exclu peut donc échapper au contrôle.

Utiliser exclusivement des transports simulés. Une revue logicielle ne valide aucune manipulation physique. Se reporter à la [grille de validation machine](docs/validation-machine.md).

## Tester le pilote sans modèle

```bash
python3 -B -m unittest discover -s tools/tests -p test_agentflow.py -v
```

Les tests créent des dépôts Git temporaires avec des doubles du catalogue, de Codex et du vérificateur. Ils ne nécessitent ni identifiants, ni modèle, ni connexion à la machine.

## Piloter une session manuellement

Pour Codex, Claude Code ou Copilot, les [rôles](docs/agentflow/roles.md) et les [consignes communes](AGENTS.md) permettent d’appliquer la même méthode sans lancer le pilote automatique. Commencer par `python3 tools/backlog.py ready`. Le guide d’[installation](docs/Development.md) explique la préparation des dépendances en dehors du pilote. Pour 00A, le diagnostic et la première installation peuvent être réalisés en session manuelle avant que ces dépendances soient présentes.

Le [plan de développement](docs/plan-developpement.md) décrit les étapes suivantes et les mises à jour de statut. Une file ne modifie pas le catalogue. Une fois les changements vérifiés, reporter les preuves et cocher les critères satisfaits avant de régénérer l’index.
