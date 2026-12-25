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

## Recette des tâches 00D à 00G du 25 décembre 2026

Le [premier essai Windows](https://github.com/orvus/Luban-NG/actions/runs/51691440970) sur `bafc738` a réussi avec 712 assertions Tape. Le [second essai](https://github.com/orvus/Luban-NG/actions/runs/51692915839) sur [ad2ae3f](https://github.com/orvus/Luban-NG/commit/ad2ae3ff9151e760546d3a83585b843a83803412) inclut les correctifs de reprise et les tests 00G. Le second push a laissé le premier essai se terminer. Aucun tag ni release.

- Le second run Windows a réussi le diagnostic, les quatre allers-retours natifs côté serveur, les 745 assertions Tape, les contrôles de style, la compilation et les contrôles de coexistence. Le paquet x64 a été installé pour l’utilisateur puis désinstallé. Les profils tiers et les associations témoins sont restés intacts. Le contrôle automatisé n’ouvre pas la fenêtre graphique de l’installateur.
- [Paquet d’essai](https://github.com/orvus/Luban-NG/actions/runs/51692915839/artifacts/17812411660) de 186 739 610 octets, disponible jusqu’au 1ᵉʳ janvier 2027 à 01 h 31, heure de Paris. Les [journaux](https://github.com/orvus/Luban-NG/actions/runs/51692915839/artifacts/17812616964) sont conservés une semaine de plus. Les liens temporaires nécessitent un accès GitHub. Ces fichiers couvrent la branche d’outillage seule. Les profils 01A et calques 03A sont sur des branches indépendantes.
- SHA-256 de `Luban-NG-4.17.11-win-x64.exe` testé, état Authenticode `NotSigned` — `3A29501AEE90FEC635CFF869D3DAD3106B98AE9508EBE604916BD5269BCF86FE`.
- SHA-256 du ZIP fourni par GitHub — `263513436ac97917fc493228ec9c8f749aa4e6a70376fd7eb3c23053ac4e34ca`.
- L’inventaire npm de production Windows recense 530 emplacements documentés et 24 à examiner avant diffusion. L’inventaire de construction diffère. Voir [le registre 00F](registre-amont.md).
- Sous Linux, la suite complète a réussi avant les derniers ajouts aux tests. Les relances de `bash scripts/verify.sh core` et `npm test` donnent 45 tests Python et 745 assertions Tape. Les 14 comparaisons de correctifs correspondent au registre. La [recette visuelle](visual-00g.md) documente séparément les résultats des contrôles d’interface, l’écart d’image et les dimensions à l’import.

Une contribution issue d’un fork externe reste à observer sur une vraie pull request. Les runs ci-dessus sont des push. La validation graphique du paquet sous Windows reste à effectuer en suivant la [recette du testeur](test-windows.md). Les captures Linux ne couvrent pas Windows. Aucun essai physique n’a été réalisé.
