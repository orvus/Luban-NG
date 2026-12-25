# 00F — Registre des correctifs amont

Comparaison avec les fondations NG `0b5ed6a`. Le [registre exploitable](upstream.json) identifie les auteurs, sujets, SHA complets et contrôles attendus. Les quatre manifestes déclarent `AGPL-3.0-or-later` et leurs fichiers `LICENSE` ont le même objet Git `0ad25db4bd1d86c452db3f9602ccdbe172438f52`. La vérification inclut les révisions des correctifs. Ce constat concerne le code déclaré par ces projets. Les ressources et dépendances ont leur propre inventaire.

| Dépôt et révision examinée | Auteur du commit de référence | Usage |
| --- | --- | --- |
| [Luban Next](https://github.com/JPaulMora/Luban-Next/tree/96aba0f5fdb2359172893a57cf56d96e2f147f1f) | Juan Mora | Base de NG, conserver les apports déjà présents |
| [Snapmaker](https://github.com/Snapmaker/Luban/tree/db573f5dff3c6db2361e198d120fb3481088196b) | duanbo1 | Distinguer les correctifs historiques des nouveautés |
| [rmcc](https://github.com/rmcc/Luban/tree/ebeef8155c7ea27c3e3304eeb6bc2ccea840f86e) | Ricardo Cerqueira | Examiner individuellement les modifications de la branche modernize |
| [TechJeeper](https://github.com/TechJeeper/LubanCNC/tree/7395c59bf4bd905547c9a6c84343c2ba6dc5120a) | TechJeeper | Comparer les hypothèses du changement de fraise |

## Décisions

Aucun code de ces correctifs n’a été importé en 00F. Les preuves ci-dessous portent sur les sources, les essais locaux cités et l’applicabilité du diff. Les scénarios à réaliser avant une future intégration restent identifiés comme tels.

- **01B, portée laser.** Juan Mora a introduit [b172d50](https://github.com/JPaulMora/Luban-Next/commit/b172d5084c7512eb8f4c8dc26f8a86605fbe01f4). La fonction `rectangleWorkSize.js` a le même contenu binaire dans NG. Sur les données synthétiques de `test/rectangleWorkSize.js`, Y passe de 350 à 335 avec le premier kit et à 323 avec les deux. [55c65e2](https://github.com/rmcc/Luban/commit/55c65e2fa1c8f18e439ae1e32d5b8514da0163fe) de Ricardo Cerqueira réaffecte les décalages à chaque itération. Avec les deux entrées du test le dernier décalage donne 338. Écarter ce remplacement. Ces valeurs servent au test logiciel uniquement.
- **01B, portée CNC.** La fenêtre de réglage CNC lit encore la taille nominale. Le [correctif CNC de Ricardo Cerqueira](https://github.com/rmcc/Luban/commit/f36c5934e692dc4dc59c112a9f81a1d0eba20fdd) ne s’applique pas directement. Réutiliser la règle commune en 01B, tester les deux ordres des kits et conserver les options inconnues de 01A. Examiner séparément le rotatif.
- **04B, DXF.** [e44dd39 de RAY](https://github.com/Snapmaker/Luban/commit/e44dd394a5874388a9bcacc826c94a3668706182) est un ancêtre de Luban Next. L’import préserve déjà les dimensions DXF au lieu d’appliquer le redimensionnement de l’image. Le test 00B relit `quarter.dxf`. Les changements de Ricardo Cerqueira [f1c8922](https://github.com/rmcc/Luban/commit/f1c89220095f0d90e3c294f3d5618202116bad4e), [b305eef](https://github.com/rmcc/Luban/commit/b305eef4bde939bda78b503cfcb8bf363561c4f5) et [1b9e250](https://github.com/rmcc/Luban/commit/1b9e25061749ccb5f440b58b567055582f1dbea4) rencontrent des conflits. Le dernier attend la structure du paquet externe `dxf` après remplacement du lecteur. NG utilise encore `./DxfParser` et Three 0.124.0. Écarter la reprise directe. Tester deux carrés équivalents de 25,4 mm et 1 pouce, calques, arc et fermeture explicite avant tout changement.
- **06H, alpha.** [8d77c7d](https://github.com/rmcc/Luban/commit/8d77c7d7fbd0f8dcc79bc8019bfc342e43c74417) de Ricardo Cerqueira supprime plusieurs mises à blanc. Le diff passe la vérification textuelle. Reporter l’intégration tant que le traitement final n’est pas couvert. Comparer les pixels noirs d’alpha 0, 128 et 255 avec inversion et rotation. Vérifier dans le parcours simulé que le transparent n’expose rien et que l’opaque conserve le dessin.
- **13F, polices.** [ac80837](https://github.com/rmcc/Luban/commit/ac808378870b90b5913e90b0803b2d10f09c7429) de Ricardo Cerqueira remplace le calcul de hauteur en points par la hauteur SVG divisée par dix. Ce diff s’applique. Comparer « A », « Ag » et deux lignes à corps constant et vérifier les dimensions en mm après réouverture avant décision. [59aef2b](https://github.com/rmcc/Luban/commit/59aef2b50917477a96b3502047afa0d318608bd5) et [447a93d](https://github.com/rmcc/Luban/commit/447a93df4dabbc75d1e92a77daec75ee6b148efd) du même auteur remplacent la bibliothèque native puis modifient les styles. Les deux sont en conflit. Isoler ces sujets et vérifier les droits des fontes utilisées.
- **07B, changement de fraise et reprise.** La gestion NG hérite de [bbb9b49](https://github.com/JPaulMora/Luban-Next/commit/bbb9b497e691ece9798eb83298eccdbd1ce2667b) et de [ba0bcfe](https://github.com/JPaulMora/Luban-Next/commit/ba0bcfea19ea64e47af8dd6b2d21147b6cdef2e7) de Juan Mora. Le module `cncToolChange.ts` est identique à ce dernier. [92e9089 de google-labs-jules[bot]](https://github.com/TechJeeper/LubanCNC/commit/92e90896afe6527899db7f5301be365272ed139c) s’applique textuellement. Il suppose un dialogue Artisan, modifie le repère et prévoit une remise en route à une valeur fixe. Refuser ce second mécanisme pour l’A350. Conserver les tests `cncToolChange.js`, ajouter avant évolution une simulation avec deux outils, l’annulation du recalage et un cas rotatif. Aucune commande physique.

## Reproduire les preuves

Placer quatre clones Git avec historique dans un répertoire extérieur. Les nommer `JPaulMora`, `Snapmaker`, `rmcc` et `TechJeeper`. Rendre chaque SHA du registre accessible et positionner le premier clone sur la révision indiquée. Utiliser une copie NG propre. Le contrôle lit les objets, compare deux fichiers par leur identifiant Git, vérifie l’ascendance et utilise `git apply --check` sans modifier la copie. Si le résultat évolue, examiner les différences et réviser la décision.

```bash
python -B scripts/check_upstream.py ../comparisons
node_modules/.bin/tape -r @babel/register test/rectangleWorkSize.js test/cncToolChange.js test/ngReferences.js
python -B scripts/delivery.py inventory
```

La première campagne a vérifié 14 correctifs, dont deux fichiers identiques, deux ancêtres, sept diffs en conflit et trois diffs applicables. Les 84 assertions ciblées ont réussi sous Linux. Pour une intégration future, conserver l’auteur, le lien du commit source, sa licence et les notices, le test avant/après et la révision NG. Un conflit signale une divergence de contexte. L’absence de conflit ne valide aucun comportement.

## Dossier d’essai et revue avant diffusion

`inventory` produit le dossier local ignoré `.luban-ng/inventory`. `collect` ajoute à l’essai Windows le verrou de production, les notices récupérées dans les paquets installés, la référence précise des sous-modules et les sources de construction. Voir la [recette de compilation](test-windows.md). Archiver aussi les journaux liés au même SHA. L’artefact temporaire ne remplace pas un hébergement durable du code correspondant.

Le premier inventaire de développement Linux a recensé 2 814 emplacements verrouillés. Sur ce poste, 2 579 ont un identifiant de licence, une référence et une notice détectée, 217 demandent un examen et 18 sont absents. Ces nombres diffèrent selon la plateforme et le verrou de production. Une URL de registre permet de retrouver un paquet, elle ne garantit pas la disponibilité de son code source complet.

Examiner les entrées `review`, les licences non standard, les binaires natifs, Electron et Chromium, les composants Snapmaker et les ressources tierces. Le statut `documented` atteste seulement la présence de trois renseignements. Avant une diffusion, vérifier chaque source et ses obligations, conserver les notices, joindre les sources manquantes ou retirer le composant. Les polices de démonstration et la bibliothèque d’exemples sont exclues du paquet d’essai. Aucune autorisation de diffusion publique n’est déduite du registre.
