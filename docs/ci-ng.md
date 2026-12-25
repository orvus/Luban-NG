# Vérifier une contribution et préparer un essai Windows

## Trois niveaux indépendants

| Contrôle | Déclenchement | Contenu et preuve |
| --- | --- | --- |
| [Rapide](../.github/workflows/ng-agentflow.yml) | Pull request, push sur main ou lancement manuel | Fiches, contrats, tests Python et plan AgentFlow à blanc sur Linux. Aucune installation npm. |
| [Application](../.github/workflows/ng-foundations.yml) | Pull request, lancement manuel ou validation du code de la branche d’outillage | Windows 2022 x64, sous-modules HTTPS, Node 20.19.6, npm 9.9.4, Python 3.12, compilation des modules natifs, diagnostic, Tape, ESLint, Stylint et build de production. Journaux 14 jours. |
| Essai Windows | Option manuelle `installer` ou commit explicite portant `[windows-test]` sur `feat/00defg-outillage` pendant la mise au point | Après la compilation, construction du paquet x64, inventaire, installation silencieuse, contrôle des témoins, chargement des modules installés, désinstallation et contrôle de l’empreinte. ZIP conservé 7 jours. |

Le déclenchement manuel dans l’onglet Actions dépend de la présence du workflow sur la branche par défaut. La voie de mise au point est limitée aux push de code sur la branche d’outillage. Un second push ne doit pas annuler un essai Windows déjà lancé. Pour une PR, le champ `installer` et le message du commit restent sans effet. Ne jamais placer ces tâches sur un runner d’atelier ou sur une machine disposant d’une connexion à la Snapmaker.

## Rejouer hors machine

Suivre [la préparation du poste](Development.md). Lancer `bash scripts/verify.sh core` puis, dans le clone équipé, `bash scripts/verify.sh full`. La compilation supplémentaire de production est `npm run build`. En local, la commande suivante donne le même format de journal qu’en CI.

```bash
python -B scripts/ci_report.py tests npm test
```

Le script conserve la sortie et un rapport JSON par commande dans `.luban-ng/ci/logs`. En CI, le résumé contient la commande, le commit, les versions, le temps, le code de sortie et le premier diagnostic reconnu. À défaut, il conserve la dernière ligne. L’identification du défaut est heuristique. Ouvrir le journal complet pour obtenir la pile et les valeurs comparées. Réserver ces commandes à des données synthétiques sans secrets ni informations d’atelier. Un échec avant le checkout ou l’initialisation de Python apparaît dans le journal natif Actions.

## Vérification d’un échec

Dans une copie temporaire de `test/rectangleWorkSize.js`, la première attente du kit seul est passée de 335 à 336. Le test ciblé a renvoyé le code 1 et le rapport a identifié l’assertion 3. Le fichier versionné est intact. Les tests de `test_ci_report.py` vérifient aussi un retour 17, une erreur suivie d’une seconde et l’échappement HTML. Les tests de `test_doctor.py` construisent des dépôts temporaires avec un sous-module absent ou à la mauvaise révision.

## Publication et accès

Les workflows actifs utilisent un runner hébergé par GitHub et `contents: read`, sans secrets de publication, mise en cache des dépendances ni persistance des identifiants de checkout. La contribution est exécutée sur `pull_request`. Les commandes de build reprennent les dépendances du projet. Les journaux sont des fichiers de diagnostic non fiables, jamais des entrées pour une publication.

Les deux anciens workflows sont conservés à titre documentaire dans [legacy](../.github/legacy/). L’un écoutait les releases publiées et demandait un droit d’écriture. L’autre, malgré son nom, était manuel et utilisait un jeton de dépôt. Aucun n’est chargé par Actions dans cette branche. Le script npm d’Electron Builder force `--publish never` et la configuration désactive le fournisseur de publication. La détection automatique des certificats est désactivée. Le contrôle PowerShell exige un paquet non signé et vérifie que la copie remise au testeur a l’empreinte exacte de l’installeur testé.

Le paquet de test est réservé à la [recette hors machine](test-windows.md). Les quatre archives sont écrites puis relues par les routes serveur de l’application sans transport matériel. La CI ne certifie pas l’ouverture graphique du paquet installé. Voir aussi le [registre des composants](registre-amont.md).
