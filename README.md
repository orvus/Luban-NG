# Luban NG

**Préparation CNC, laser et rotative pour Snapmaker 2.0**

[Plan de développement](docs/plan-developpement.md) · [Catalogue des tâches](docs/tasks/README.md) · [Guide AgentFlow](README_AGENTFLOW_FR.md) · [Architecture](ARCHITECTURE.md)

Luban NG est un fork communautaire de [Luban Next](https://github.com/JPaulMora/Luban-Next), lui-même issu de [Snapmaker Luban](https://github.com/Snapmaker/Luban). Le projet vise en premier lieu la famille A350, avec la fraiseuse 200 W, le laser 10 W et le module rotatif. Les fonctions d’impression 3D héritées restent dans le dépôt.

## État du projet

Le dépôt démarre sur la [révision 96aba0f de Luban Next](https://github.com/JPaulMora/Luban-Next/tree/96aba0f5fdb2359172893a57cf56d96e2f147f1f). Les premières modifications isolent [le profil et les mises à jour de Luban NG](docs/identite-ng.md). La [recette des fondations](docs/validation-00abc.md) indique ce qui a été testé, les limites et les contrôles restant à effectuer. Le [corpus de référence](docs/regression-00b.md) couvre la CNC et le laser à plat et en rotatif. Les autres évolutions sont suivies dans le catalogue. Aucun installateur NG n’est distribué par ces contrôles.

| Besoin | Où commencer |
| --- | --- |
| Préparer le poste et les tests | [Lot 00](docs/tasks/README.md#lot-00) et [guide de développement](docs/Development.md) |
| Confirmer les courses et contrôler le G-code | [Matériel](docs/tasks/README.md#lot-01) et [contrôles](docs/tasks/README.md#lot-02) |
| Dessiner et gérer les outils | [Opérations](docs/tasks/README.md#lot-03), [SVG et DXF](docs/tasks/README.md#lot-04), [matériaux](docs/tasks/README.md#lot-05) |
| Préparer la fabrication | [Laser](docs/tasks/README.md#lot-06), [CNC](docs/tasks/README.md#lot-07), [simulation](docs/tasks/README.md#lot-08), [rotatif](docs/tasks/README.md#lot-09) |
| Explorer les fonctions avancées | [Usinage et STEP](docs/tasks/README.md#lot-10), [hybride](docs/tasks/README.md#lot-11), [générateurs](docs/tasks/README.md#lot-12), [interface](docs/tasks/README.md#lot-13) |

## Vérifier le dépôt

Ces commandes utilisent Git, Bash et Python 3.11 ou supérieur sous Linux ou WSL. Elles ne nécessitent ni modèle, ni connexion à la Snapmaker, ni installation npm.

```bash
git clone https://github.com/orvus/Luban-NG.git
cd Luban-NG
bash scripts/verify.sh core
python3 tools/backlog.py ready
python3 tools/agentflow.py --queue 00A 00B --dry-run
```

Pour développer, lire [AGENTS.md](AGENTS.md) et le [guide des routines](README_AGENTFLOW_FR.md). Les tâches vivent dans Git. Les contrôles et les tests de l’automatisation ne valident aucune machine. Toute validation physique est consignée à part dans la [grille de recette](docs/validation-machine.md).

## Origines et licence

Le [guide de la base Luban Next](docs/LUBAN_NEXT.md) décrit les fonctionnalités héritées et renvoie aux publications de l’amont. Les contributions NG sont identifiées dans l’historique Git. Le projet conserve les attributions de Snapmaker, de Luban Next et des autres contributeurs, ainsi que la [licence GNU AGPL v3](LICENSE). Les métadonnées npm indiquent `AGPL-3.0-or-later`.
