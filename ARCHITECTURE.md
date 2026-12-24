# Architecture de Luban NG

Luban NG s’appuie sur [Luban Next](https://github.com/JPaulMora/Luban-Next/tree/96aba0f5fdb2359172893a57cf56d96e2f147f1f). Les observations ci-dessous concernent cette révision. Les comportements visés sont des objectifs du [plan de travail](docs/tasks/README.md). Chaque évolution doit encore être démontrée par ses tests et sa revue.

## Points d’entrée et évolutions attendues

| Domaine | Base observée | Cible Luban NG |
| --- | --- | --- |
| Machine | `src/app/machines/snapmaker-a350.ts` regroupe A350, A350T et F350, les têtes et les corrections des deux kits. | Le lot 01 distingue la variante déclarée, les accessoires réellement identifiés et les limites confirmées pour chaque tête. |
| Projet | `src/app/flux/`, `src/app/models/` et `src/app/toolpaths/` portent le dessin et les parcours. Le laser peut séparer les couleurs SVG. | Les lots 03 à 06 et 12 associent calques, géométrie, opérations, profils et générateurs avec des références stables. |
| Calcul | `src/server/services/task-manager/workers/generateToolPath.ts` prépare notamment les entrées de `src/server/slicer/call-engine.js`, qui appelle Lunar. Le dépôt contient aussi des générateurs locaux. | Le lot 10 vérifie le moteur réellement emprunté pour chaque mode, puis isole les nouvelles stratégies sans changer implicitement les anciens projets. |
| Export | `generateGcode.js` dans le même répertoire produit le fichier final. `src/shared/lib/cncToolChange.ts` insère des séquences de changement entre fraises différentes et refuse ce changement en rotatif. | Les lots 07, 09 et 11 découpent les opérations en fichiers autonomes avec une fiche de montage. Toute intervention physique reste manuelle. |
| Simulation | `src/server/lib/cnc/solidSimulation/` applique plusieurs profils d’outil à un même brut. Le calcul actuel peut ajuster son cadre aux trajectoires intermédiaires. | Les lots 02 et 08 relisent les fichiers finaux, conservent le brut physique dans son repère et contrôlent les volumes balayés durant les liaisons comme durant les coupes. |
| Connexions | `src/server/services/machine/ConnectionManager.ts` choisit un canal. Les vues échangent avec le serveur via `src/app/communication/`. | Les lots 01, 02 et 13 distinguent information déclarée, télémétrie récente, état inconnu et confirmation humaine. |

## Du projet au fichier contrôlé

1. **Conserver la source.** Stocker la géométrie d’origine, les unités et les transformations séparément. Chaque opération référence les objets à traiter. La visibilité d’un calque et la participation à l’export sont deux décisions distinctes.
2. **Figer les entrées du calcul.** Associer à chaque demande sa révision de projet, son profil matériel, son outil ou sa tête, le brut, le repère et les réglages. Un résultat annulé ou provenant d’une révision antérieure ne peut pas remplacer le résultat courant.
3. **Planifier les opérations.** Respecter l’ordre des dépendances, les zones de maintien et la libération de la pièce. Séparer chaque changement de tête, de montage ou de fraise. Pour une suite de fraises A, B, A, conserver trois étapes.
4. **Produire et relire.** Les mouvements intermédiaires servent à l’aperçu. Le lecteur de 02A repart des octets du fichier final, avec un état neuf par fichier. Conserver ligne, opération si connue, unités, transformation, état de l’outil et mouvement. Un état ambigu se propage jusqu’à ce qu’il soit établi de nouveau.
5. **Comparer et expliquer.** Les contrôles géométriques, les états d’outil, les collisions et la simulation utilisent ces mêmes événements. Tout résultat indique sa couverture et les éléments inconnus. La fréquence de rendu ne détermine pas la finesse des contrôles.
6. **Vérifier la correspondance.** Associer le rapport au contenu du fichier, au profil, au montage, au repère et à la version des contrôles. Après modification, invalider les résultats affectés avant toute action de transfert. La consultation locale reste possible.

## Repères et unités

Le dessin est converti en millimètres une fois. Les transformations du dessin vers la pièce, de la pièce vers la fixation et de la fixation vers la machine restent identifiables et réversibles. Conserver la précision interne jusqu’à l’écriture du fichier. Déclarer les tolérances de comparaison en fonction de la résolution effectivement disponible.

- **CNC 200 W** — Le rayon effectif, le jeu et la surépaisseur ont chacun un rôle distinct. L’outil coupant peut pénétrer dans la matière prévue. La queue, la pince et l’écrou restent des obstacles. Une consigne de rotation ne prouve pas une rotation mesurée.
- **Laser 10 W** — Séparer la géométrie du dessin, la largeur mesurée du trait, l’étalonnage de la caméra et la référence de mise au point. Conserver séparément puissance demandée, état d’émission interprété et exposition estimée.
- **Axe B** — Conserver les angles cumulés en degrés et les longueurs axiales en millimètres. Pour un cylindre, un tour correspond à une longueur développée de π fois le diamètre. L’origine et le sens sont explicites. Une avance mixte nécessite une convention documentée du contrôleur.
- **Projet hybride** — Partager le repère XY de la pièce. Chaque tête garde sa transformation de montage et sa référence verticale. Mesurer l’erreur sur un point indépendant. Un changement de fixation invalide l’alignement concerné. Le manifeste relie chaque fichier à une seule étape.

## Protocoles et limites de l’automatisation

Le dépôt comporte des canaux série texte, SACP sur série, TCP ou UDP, ainsi qu’un canal HTTP nommé `SstpHttpChannel`. Leur présence dans le logiciel ne démontre pas leur prise en charge par une Snapmaker donnée. Conserver pour chaque observation le protocole effectivement identifié, la session et la provenance des valeurs. Une réponse tardive de l’ancienne session ne rétablit aucune confirmation.

Les tests utilisent des transports simulés. Ils séparent sélection, préparation, transfert et demande de démarrage. Aucun calcul, aperçu, chargement de projet, test, nouvel essai de connexion ou retour de veille ne déclenche de mouvement ni d’activation physique. Une copie déjà présente sur la machine échappe aux garanties de correspondance locales.

## Vérification

Lire les [contrats par domaine](docs/agentflow/contracts.json), la [méthode de revue](docs/agentflow/revue.md) et les [limites de la validation machine](docs/validation-machine.md). Les essais logiciels et les constats d’un opérateur sont consignés séparément. Les commandes de travail sont décrites dans [le guide Agentflow](README_AGENTFLOW_FR.md).
