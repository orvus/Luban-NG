# Luban NG · Catalogue des tâches

110 fiches dans 14 lots. Les fiches sont la source de référence. Ce catalogue est généré par `python3 tools/backlog.py index`.

[Plan et jalons](../plan-developpement.md) · [Guide AgentFlow](../../README_AGENTFLOW_FR.md) · [Revue](../agentflow/revue.md) · [Validation machine](../validation-machine.md)

P0 couvre les fondations et contrôles prioritaires. P1 couvre les fonctions de fabrication. P2 regroupe les extensions et l’ergonomie. Les prérequis déterminent l’ordre effectif.

| Lot | Domaine | Terminées |
| --- | --- | --- |
| [00](#lot-00) | Installation, tests et distribution | 0 / 7 |
| [01](#lot-01) | Compatibilité Snapmaker 2.0 | 0 / 6 |
| [02](#lot-02) | Contrôle du G-code | 0 / 7 |
| [03](#lot-03) | Calques, opérations et historique | 0 / 6 |
| [04](#lot-04) | Dessin, import et imbrication | 0 / 9 |
| [05](#lot-05) | Matériaux, fraises et essais | 0 / 7 |
| [06](#lot-06) | Laser 10 W | 0 / 9 |
| [07](#lot-07) | Fraisage 200 W | 0 / 10 |
| [08](#lot-08) | Simulation et collisions | 0 / 9 |
| [09](#lot-09) | Module rotatif | 0 / 10 |
| [10](#lot-10) | Stratégies avancées et STEP | 0 / 10 |
| [11](#lot-11) | Projets hybrides CNC et laser | 0 / 5 |
| [12](#lot-12) | Générateurs paramétriques | 0 / 7 |
| [13](#lot-13) | Interface et performances | 0 / 8 |

<a id="lot-00"></a>

## 00 · Installation, tests et distribution

| ID | Tâche | Priorité | État | Prérequis |
| --- | --- | --- | --- | --- |
| [00A](00a-reproduire-lenvironnement-de-developpement-sur-windows-et-wsl.md) | Reproduire l’environnement de développement sur Windows et WSL | P0 | En revue | — |
| [00B](00b-constituer-un-corpus-de-non-regression-sans-machine.md) | Constituer un corpus de non-régression sans machine | P0 | En revue | [00A](00a-reproduire-lenvironnement-de-developpement-sur-windows-et-wsl.md) |
| [00C](00c-isoler-lidentite-de-lapplication-et-ses-mises-a-jour.md) | Isoler l’identité de l’application et ses mises à jour | P0 | En revue | [00A](00a-reproduire-lenvironnement-de-developpement-sur-windows-et-wsl.md) |
| [00D](00d-produire-et-controler-un-installateur-windows-x64.md) | Produire et contrôler un installateur Windows x64 | P0 | En revue | [00B](00b-constituer-un-corpus-de-non-regression-sans-machine.md), [00C](00c-isoler-lidentite-de-lapplication-et-ses-mises-a-jour.md) |
| [00E](00e-executer-les-controles-applicatifs-sur-les-contributions.md) | Exécuter les contrôles applicatifs sur les contributions | P0 | En revue | [00B](00b-constituer-un-corpus-de-non-regression-sans-machine.md) |
| [00F](00f-suivre-les-correctifs-amont-et-leurs-licences.md) | Suivre les correctifs amont et leurs licences | P0 | En revue | [00B](00b-constituer-un-corpus-de-non-regression-sans-machine.md) |
| [00G](00g-automatiser-les-captures-et-la-recette-visuelle-de-lediteur.md) | Automatiser les captures et la recette visuelle de l’éditeur | P0 | En revue | [00B](00b-constituer-un-corpus-de-non-regression-sans-machine.md) |

<a id="lot-01"></a>

## 01 · Compatibilité Snapmaker 2.0

| ID | Tâche | Priorité | État | Prérequis |
| --- | --- | --- | --- | --- |
| [01A](01a-decrire-les-configurations-materielles-de-la-famille-a350.md) | Décrire les configurations matérielles de la famille A350 | P0 | En revue | [00A](00a-reproduire-lenvironnement-de-developpement-sur-windows-et-wsl.md) |
| [01B](01b-calculer-les-courses-utiles-avec-quick-swap-et-les-renforts.md) | Calculer les courses utiles avec Quick Swap et les renforts | P0 | En revue | [00B](00b-constituer-un-corpus-de-non-regression-sans-machine.md), [01A](01a-decrire-les-configurations-materielles-de-la-famille-a350.md) |
| [01C](01c-verifier-la-tete-et-le-montage-a-la-connexion.md) | Vérifier la tête et le montage à la connexion | P0 | À faire | [01A](01a-decrire-les-configurations-materielles-de-la-famille-a350.md), [01B](01b-calculer-les-courses-utiles-avec-quick-swap-et-les-renforts.md) |
| [01D](01d-controler-le-repere-de-travail-et-les-deplacements-manuels.md) | Contrôler le repère de travail et les déplacements manuels | P0 | À faire | [01B](01b-calculer-les-courses-utiles-avec-quick-swap-et-les-renforts.md), [01C](01c-verifier-la-tete-et-le-montage-a-la-connexion.md) |
| [01E](01e-reproduire-et-corriger-la-surallocation-de-lapercu-cnc-signalee-d.md) | Reproduire et corriger la surallocation de l’aperçu CNC signalée dans la PR nº 5 | P0 | En revue | [00B](00b-constituer-un-corpus-de-non-regression-sans-machine.md), [01A](01a-decrire-les-configurations-materielles-de-la-famille-a350.md) |
| [01F](01f-etablir-la-matrice-de-compatibilite-et-le-registre-des-anomalies.md) | Établir la matrice de compatibilité et le registre des anomalies | P0 | À faire | [01C](01c-verifier-la-tete-et-le-montage-a-la-connexion.md), [01D](01d-controler-le-repere-de-travail-et-les-deplacements-manuels.md), [01E](01e-reproduire-et-corriger-la-surallocation-de-lapercu-cnc-signalee-d.md) |

<a id="lot-02"></a>

## 02 · Contrôle du G-code

| ID | Tâche | Priorité | État | Prérequis |
| --- | --- | --- | --- | --- |
| [02A](02a-lire-le-g-code-final-et-reconstituer-les-mouvements.md) | Lire le G-code final et reconstituer les mouvements | P0 | En revue | [00B](00b-constituer-un-corpus-de-non-regression-sans-machine.md), [01A](01a-decrire-les-configurations-materielles-de-la-famille-a350.md) |
| [02B](02b-verifier-les-courses-et-la-profondeur-sur-chaque-mouvement.md) | Vérifier les courses et la profondeur sur chaque mouvement | P0 | À faire | [01B](01b-calculer-les-courses-utiles-avec-quick-swap-et-les-renforts.md), [02A](02a-lire-le-g-code-final-et-reconstituer-les-mouvements.md) |
| [02C](02c-controler-la-puissance-laser-et-les-etats-de-la-broche.md) | Contrôler la puissance laser et les états de la broche | P0 | À faire | [01C](01c-verifier-la-tete-et-le-montage-a-la-connexion.md), [02A](02a-lire-le-g-code-final-et-reconstituer-les-mouvements.md) |
| [02D](02d-presenter-un-rapport-de-controle-exploitable-avant-envoi.md) | Présenter un rapport de contrôle exploitable avant envoi | P0 | À faire | [02B](02b-verifier-les-courses-et-la-profondeur-sur-chaque-mouvement.md), [02C](02c-controler-la-puissance-laser-et-les-etats-de-la-broche.md) |
| [02E](02e-lier-les-controles-au-fichier-reellement-envoye.md) | Lier les contrôles au fichier réellement envoyé | P0 | À faire | [01C](01c-verifier-la-tete-et-le-montage-a-la-connexion.md), [02D](02d-presenter-un-rapport-de-controle-exploitable-avant-envoi.md) |
| [02F](02f-comparer-deux-programmes-par-trajectoire-et-par-operation.md) | Comparer deux programmes par trajectoire et par opération | P0 | À faire | [02A](02a-lire-le-g-code-final-et-reconstituer-les-mouvements.md), [02D](02d-presenter-un-rapport-de-controle-exploitable-avant-envoi.md) |
| [02G](02g-estimer-les-durees-par-operation-et-expliquer-les-ecarts.md) | Estimer les durées par opération et expliquer les écarts | P0 | À faire | [02A](02a-lire-le-g-code-final-et-reconstituer-les-mouvements.md), [02D](02d-presenter-un-rapport-de-controle-exploitable-avant-envoi.md) |

<a id="lot-03"></a>

## 03 · Calques, opérations et historique

| ID | Tâche | Priorité | État | Prérequis |
| --- | --- | --- | --- | --- |
| [03A](03a-organiser-le-dessin-en-calques-nommes.md) | Organiser le dessin en calques nommés | P1 | En revue | [00B](00b-constituer-un-corpus-de-non-regression-sans-machine.md) |
| [03B](03b-piloter-les-operations-independamment-des-calques.md) | Piloter les opérations indépendamment des calques | P1 | En revue | [03A](03a-organiser-le-dessin-en-calques-nommes.md) |
| [03C](03c-rendre-lhistorique-et-les-commandes-annuler-et-retablir-fiables.md) | Rendre l’historique et les commandes Annuler et Rétablir fiables | P1 | En revue | [03A](03a-organiser-le-dessin-en-calques-nommes.md), [03B](03b-piloter-les-operations-independamment-des-calques.md) |
| [03D](03d-securiser-la-sauvegarde-automatique-et-la-restauration.md) | Sécuriser la sauvegarde automatique et la restauration | P1 | À faire | [03B](03b-piloter-les-operations-independamment-des-calques.md), [03C](03c-rendre-lhistorique-et-les-commandes-annuler-et-retablir-fiables.md) |
| [03E](03e-mesurer-distances-angles-diametres-et-entraxes.md) | Mesurer distances, angles, diamètres et entraxes | P1 | En revue | [03A](03a-organiser-le-dessin-en-calques-nommes.md) |
| [03F](03f-positionner-les-objets-par-cotes-et-par-alignement.md) | Positionner les objets par cotes et par alignement | P1 | À faire | [03A](03a-organiser-le-dessin-en-calques-nommes.md), [03C](03c-rendre-lhistorique-et-les-commandes-annuler-et-retablir-fiables.md), [03E](03e-mesurer-distances-angles-diametres-et-entraxes.md) |

<a id="lot-04"></a>

## 04 · Dessin, import et imbrication

| ID | Tâche | Priorité | État | Prérequis |
| --- | --- | --- | --- | --- |
| [04A](04a-importer-les-svg-a-leurs-dimensions-reelles.md) | Importer les SVG à leurs dimensions réelles | P1 | En revue | [00B](00b-constituer-un-corpus-de-non-regression-sans-machine.md), [03A](03a-organiser-le-dessin-en-calques-nommes.md) |
| [04B](04b-respecter-les-unites-et-les-calques-des-fichiers-dxf.md) | Respecter les unités et les calques des fichiers DXF | P1 | En revue | [04A](04a-importer-les-svg-a-leurs-dimensions-reelles.md) |
| [04C](04c-diagnostiquer-les-defauts-des-contours.md) | Diagnostiquer les défauts des contours | P1 | À faire | [04A](04a-importer-les-svg-a-leurs-dimensions-reelles.md), [04B](04b-respecter-les-unites-et-les-calques-des-fichiers-dxf.md) |
| [04D](04d-reparer-les-traces-avec-un-apercu-avant-validation.md) | Réparer les tracés avec un aperçu avant validation | P1 | À faire | [04C](04c-diagnostiquer-les-defauts-des-contours.md) |
| [04E](04e-regler-lepaisseur-des-traits-et-les-convertir-en-contours.md) | Régler l’épaisseur des traits et les convertir en contours | P1 | À faire | [04A](04a-importer-les-svg-a-leurs-dimensions-reelles.md), [04C](04c-diagnostiquer-les-defauts-des-contours.md) |
| [04F](04f-editer-les-noeuds-mesurer-et-positionner-les-motifs.md) | Éditer les nœuds, mesurer et positionner les motifs | P1 | À faire | [04C](04c-diagnostiquer-les-defauts-des-contours.md), [03F](03f-positionner-les-objets-par-cotes-et-par-alignement.md) |
| [04G](04g-combiner-les-formes-et-decaler-leurs-contours.md) | Combiner les formes et décaler leurs contours | P1 | À faire | [04D](04d-reparer-les-traces-avec-un-apercu-avant-validation.md) |
| [04H](04h-optimiser-limbrication-sur-une-plaque.md) | Optimiser l’imbrication sur une plaque | P1 | À faire | [04D](04d-reparer-les-traces-avec-un-apercu-avant-validation.md), [03B](03b-piloter-les-operations-independamment-des-calques.md) |
| [04I](04i-repartir-automatiquement-les-pieces-sur-plusieurs-plaques.md) | Répartir automatiquement les pièces sur plusieurs plaques | P1 | À faire | [04H](04h-optimiser-limbrication-sur-une-plaque.md) |

<a id="lot-05"></a>

## 05 · Matériaux, fraises et essais

| ID | Tâche | Priorité | État | Prérequis |
| --- | --- | --- | --- | --- |
| [05A](05a-centraliser-les-matieres-et-les-epaisseurs-mesurees.md) | Centraliser les matières et les épaisseurs mesurées | P1 | En revue | [00B](00b-constituer-un-corpus-de-non-regression-sans-machine.md), [01A](01a-decrire-les-configurations-materielles-de-la-famille-a350.md) |
| [05B](05b-constituer-une-bibliotheque-de-fraises-et-de-porte-outils.md) | Constituer une bibliothèque de fraises et de porte-outils | P1 | À faire | [01A](01a-decrire-les-configurations-materielles-de-la-famille-a350.md), [05A](05a-centraliser-les-matieres-et-les-epaisseurs-mesurees.md) |
| [05C](05c-associer-les-reglages-a-la-machine-au-materiau-et-a-loutil.md) | Associer les réglages à la machine, au matériau et à l’outil | P1 | À faire | [03B](03b-piloter-les-operations-independamment-des-calques.md), [05A](05a-centraliser-les-matieres-et-les-epaisseurs-mesurees.md), [05B](05b-constituer-une-bibliotheque-de-fraises-et-de-porte-outils.md) |
| [05D](05d-comparer-les-parametres-de-coupe-cnc-aux-donnees-de-la-fraise.md) | Comparer les paramètres de coupe CNC aux données de la fraise | P1 | À faire | [05B](05b-constituer-une-bibliotheque-de-fraises-et-de-porte-outils.md), [05C](05c-associer-les-reglages-a-la-machine-au-materiau-et-a-loutil.md) |
| [05E](05e-etendre-les-eprouvettes-laser-et-les-grilles-de-reglages.md) | Étendre les éprouvettes laser et les grilles de réglages | P1 | À faire | [05C](05c-associer-les-reglages-a-la-machine-au-materiau-et-a-loutil.md) |
| [05F](05f-generer-des-eprouvettes-cnc-comparables.md) | Générer des éprouvettes CNC comparables | P1 | À faire | [05C](05c-associer-les-reglages-a-la-machine-au-materiau-et-a-loutil.md), [05D](05d-comparer-les-parametres-de-coupe-cnc-aux-donnees-de-la-fraise.md) |
| [05G](05g-archiver-les-essais-et-reutiliser-un-resultat-valide.md) | Archiver les essais et réutiliser un résultat validé | P1 | À faire | [05E](05e-etendre-les-eprouvettes-laser-et-les-grilles-de-reglages.md), [05F](05f-generer-des-eprouvettes-cnc-comparables.md) |

<a id="lot-06"></a>

## 06 · Laser 10 W

| ID | Tâche | Priorité | État | Prérequis |
| --- | --- | --- | --- | --- |
| [06A](06a-mesurer-la-largeur-de-coupe-et-choisir-un-jeu-dassemblage.md) | Mesurer la largeur de coupe et choisir un jeu d’assemblage | P1 | À faire | [04G](04g-combiner-les-formes-et-decaler-leurs-contours.md), [05G](05g-archiver-les-essais-et-reutiliser-un-resultat-valide.md) |
| [06B](06b-associer-les-couleurs-et-les-calques-aux-operations-laser.md) | Associer les couleurs et les calques aux opérations laser | P1 | À faire | [03A](03a-organiser-le-dessin-en-calques-nommes.md), [03B](03b-piloter-les-operations-independamment-des-calques.md), [04A](04a-importer-les-svg-a-leurs-dimensions-reelles.md), [05C](05c-associer-les-reglages-a-la-machine-au-materiau-et-a-loutil.md) |
| [06C](06c-preparer-les-passes-de-decoupe-et-les-attaches-de-maintien.md) | Préparer les passes de découpe et les attaches de maintien | P1 | À faire | [03B](03b-piloter-les-operations-independamment-des-calques.md), [04C](04c-diagnostiquer-les-defauts-des-contours.md), [05C](05c-associer-les-reglages-a-la-machine-au-materiau-et-a-loutil.md), [06A](06a-mesurer-la-largeur-de-coupe-et-choisir-un-jeu-dassemblage.md) |
| [06D](06d-ordonner-la-gravure-et-les-decoupes-imbriquees.md) | Ordonner la gravure et les découpes imbriquées | P1 | À faire | [04C](04c-diagnostiquer-les-defauts-des-contours.md), [06B](06b-associer-les-couleurs-et-les-calques-aux-operations-laser.md) |
| [06E](06e-reduire-les-deplacements-a-vide-entre-les-traces.md) | Réduire les déplacements à vide entre les tracés | P1 | À faire | [06D](06d-ordonner-la-gravure-et-les-decoupes-imbriquees.md), [06C](06c-preparer-les-passes-de-decoupe-et-les-attaches-de-maintien.md) |
| [06F](06f-corriger-la-perspective-de-la-camera-et-mesurer-lerreur-de-placem.md) | Corriger la perspective de la caméra et mesurer l’erreur de placement | P1 | À faire | [01A](01a-decrire-les-configurations-materielles-de-la-famille-a350.md), [05A](05a-centraliser-les-matieres-et-les-epaisseurs-mesurees.md) |
| [06G](06g-placer-les-pieces-sur-des-chutes-photographiees.md) | Placer les pièces sur des chutes photographiées | P1 | À faire | [04I](04i-repartir-automatiquement-les-pieces-sur-plusieurs-plaques.md), [06F](06f-corriger-la-perspective-de-la-camera-et-mesurer-lerreur-de-placem.md) |
| [06H](06h-preparer-les-photos-et-comparer-les-modes-de-tramage.md) | Préparer les photos et comparer les modes de tramage | P1 | À faire | [05C](05c-associer-les-reglages-a-la-machine-au-materiau-et-a-loutil.md), [05G](05g-archiver-les-essais-et-reutiliser-un-resultat-valide.md) |
| [06I](06i-creer-des-remplissages-croises-a-angles-variables.md) | Créer des remplissages croisés à angles variables | P1 | À faire | [04G](04g-combiner-les-formes-et-decaler-leurs-contours.md), [05C](05c-associer-les-reglages-a-la-machine-au-materiau-et-a-loutil.md), [06D](06d-ordonner-la-gravure-et-les-decoupes-imbriquees.md) |

<a id="lot-07"></a>

## 07 · Fraisage 200 W

| ID | Tâche | Priorité | État | Prérequis |
| --- | --- | --- | --- | --- |
| [07A](07a-exporter-un-fichier-cnc-par-etape-et-par-fraise.md) | Exporter un fichier CNC par étape et par fraise | P1 | À faire | [02B](02b-verifier-les-courses-et-la-profondeur-sur-chaque-mouvement.md), [03B](03b-piloter-les-operations-independamment-des-calques.md), [05B](05b-constituer-une-bibliotheque-de-fraises-et-de-porte-outils.md) |
| [07B](07b-guider-le-changement-manuel-de-fraise-et-le-recalage.md) | Guider le changement manuel de fraise et le recalage | P1 | À faire | [07A](07a-exporter-un-fichier-cnc-par-etape-et-par-fraise.md) |
| [07C](07c-calculer-lavance-par-dent-et-la-vitesse-de-rotation.md) | Calculer l’avance par dent et la vitesse de rotation | P1 | À faire | [05D](05d-comparer-les-parametres-de-coupe-cnc-aux-donnees-de-la-fraise.md) |
| [07D](07d-compenser-le-diametre-reel-et-choisir-le-cote-de-coupe.md) | Compenser le diamètre réel et choisir le côté de coupe | P1 | À faire | [03B](03b-piloter-les-operations-independamment-des-calques.md), [05B](05b-constituer-une-bibliotheque-de-fraises-et-de-porte-outils.md) |
| [07E](07e-generer-le-surfacage-du-brut-et-du-plateau-martyr.md) | Générer le surfaçage du brut et du plateau martyr | P1 | À faire | [02B](02b-verifier-les-courses-et-la-profondeur-sur-chaque-mouvement.md), [05B](05b-constituer-une-bibliotheque-de-fraises-et-de-porte-outils.md), [07B](07b-guider-le-changement-manuel-de-fraise-et-le-recalage.md) |
| [07F](07f-placer-et-deplacer-les-attaches-sur-le-contour.md) | Placer et déplacer les attaches sur le contour | P1 | À faire | [07D](07d-compenser-le-diametre-reel-et-choisir-le-cote-de-coupe.md) |
| [07G](07g-lier-lebauche-et-la-finition-avec-une-surepaisseur.md) | Lier l’ébauche et la finition avec une surépaisseur | P1 | À faire | [07A](07a-exporter-un-fichier-cnc-par-etape-et-par-fraise.md), [07D](07d-compenser-le-diametre-reel-et-choisir-le-cote-de-coupe.md), [07F](07f-placer-et-deplacer-les-attaches-sur-le-contour.md) |
| [07H](07h-prevoir-des-entrees-en-rampe-et-en-helice.md) | Prévoir des entrées en rampe et en hélice | P1 | À faire | [07D](07d-compenser-le-diametre-reel-et-choisir-le-cote-de-coupe.md) |
| [07I](07i-percer-une-serie-de-trous-avec-debourrage.md) | Percer une série de trous avec débourrage | P1 | À faire | [03B](03b-piloter-les-operations-independamment-des-calques.md), [05B](05b-constituer-une-bibliotheque-de-fraises-et-de-porte-outils.md), [07A](07a-exporter-un-fichier-cnc-par-etape-et-par-fraise.md) |
| [07J](07j-preparer-un-usinage-recto-verso-sur-pions.md) | Préparer un usinage recto verso sur pions | P1 | À faire | [07B](07b-guider-le-changement-manuel-de-fraise-et-le-recalage.md), [07I](07i-percer-une-serie-de-trous-avec-debourrage.md) |

<a id="lot-08"></a>

## 08 · Simulation et collisions

| ID | Tâche | Priorité | État | Prérequis |
| --- | --- | --- | --- | --- |
| [08A](08a-relire-les-fichiers-exportes-pour-construire-la-simulation.md) | Relire les fichiers exportés pour construire la simulation | P1 | À faire | [02A](02a-lire-le-g-code-final-et-reconstituer-les-mouvements.md), [03B](03b-piloter-les-operations-independamment-des-calques.md), [07A](07a-exporter-un-fichier-cnc-par-etape-et-par-fraise.md) |
| [08B](08b-piloter-la-simulation-avec-lecture-pause-et-curseur.md) | Piloter la simulation avec lecture, pause et curseur | P1 | À faire | [08A](08a-relire-les-fichiers-exportes-pour-construire-la-simulation.md) |
| [08C](08c-afficher-progressivement-la-matiere-retiree-du-brut.md) | Afficher progressivement la matière retirée du brut | P1 | À faire | [07G](07g-lier-lebauche-et-la-finition-avec-une-surepaisseur.md), [08B](08b-piloter-la-simulation-avec-lecture-pause-et-curseur.md) |
| [08D](08d-comparer-la-matiere-restante-au-modele-cible.md) | Comparer la matière restante au modèle cible | P1 | À faire | [08C](08c-afficher-progressivement-la-matiere-retiree-du-brut.md) |
| [08E](08e-decrire-le-bridage-et-les-volumes-des-tetes.md) | Décrire le bridage et les volumes des têtes | P1 | À faire | [01A](01a-decrire-les-configurations-materielles-de-la-famille-a350.md), [05B](05b-constituer-une-bibliotheque-de-fraises-et-de-porte-outils.md), [08A](08a-relire-les-fichiers-exportes-pour-construire-la-simulation.md) |
| [08F](08f-detecter-les-collisions-sur-tout-le-trajet-de-la-tete.md) | Détecter les collisions sur tout le trajet de la tête | P1 | À faire | [02B](02b-verifier-les-courses-et-la-profondeur-sur-chaque-mouvement.md), [08C](08c-afficher-progressivement-la-matiere-retiree-du-brut.md), [08E](08e-decrire-le-bridage-et-les-volumes-des-tetes.md) |
| [08G](08g-visualiser-lexposition-laser-et-les-passages-cumules.md) | Visualiser l’exposition laser et les passages cumulés | P1 | À faire | [06A](06a-mesurer-la-largeur-de-coupe-et-choisir-un-jeu-dassemblage.md), [08B](08b-piloter-la-simulation-avec-lecture-pause-et-curseur.md), [08E](08e-decrire-le-bridage-et-les-volumes-des-tetes.md) |
| [08H](08h-relier-les-alertes-de-simulation-a-la-preparation-du-projet.md) | Relier les alertes de simulation à la préparation du projet | P1 | À faire | [08D](08d-comparer-la-matiere-restante-au-modele-cible.md), [08F](08f-detecter-les-collisions-sur-tout-le-trajet-de-la-tete.md), [08G](08g-visualiser-lexposition-laser-et-les-passages-cumules.md) |
| [08I](08i-limiter-la-memoire-et-accelerer-les-retours-dans-la-simulation.md) | Limiter la mémoire et accélérer les retours dans la simulation | P1 | À faire | [08C](08c-afficher-progressivement-la-matiere-retiree-du-brut.md), [08G](08g-visualiser-lexposition-laser-et-les-passages-cumules.md) |

<a id="lot-09"></a>

## 09 · Module rotatif

| ID | Tâche | Priorité | État | Prérequis |
| --- | --- | --- | --- | --- |
| [09A](09a-definir-un-repere-rotatif-commun-au-laser-et-a-la-cnc.md) | Définir un repère rotatif commun au laser et à la CNC | P1 | À faire | [01A](01a-decrire-les-configurations-materielles-de-la-famille-a350.md), [02A](02a-lire-le-g-code-final-et-reconstituer-les-mouvements.md), [03B](03b-piloter-les-operations-independamment-des-calques.md) |
| [09B](09b-synchroniser-la-vue-deroulee-et-la-vue-3d-en-temps-reel.md) | Synchroniser la vue déroulée et la vue 3D en temps réel | P1 | À faire | [09A](09a-definir-un-repere-rotatif-commun-au-laser-et-a-la-cnc.md), [08B](08b-piloter-la-simulation-avec-lecture-pause-et-curseur.md) |
| [09C](09c-modeliser-les-mors-la-contre-pointe-et-le-brut-en-rotation.md) | Modéliser les mors, la contre-pointe et le brut en rotation | P1 | À faire | [08E](08e-decrire-le-bridage-et-les-volumes-des-tetes.md), [09A](09a-definir-un-repere-rotatif-commun-au-laser-et-a-la-cnc.md) |
| [09D](09d-simuler-les-mouvements-rotatifs-et-leurs-collisions.md) | Simuler les mouvements rotatifs et leurs collisions | P1 | À faire | [08F](08f-detecter-les-collisions-sur-tout-le-trajet-de-la-tete.md), [09B](09b-synchroniser-la-vue-deroulee-et-la-vue-3d-en-temps-reel.md), [09C](09c-modeliser-les-mors-la-contre-pointe-et-le-brut-en-rotation.md) |
| [09E](09e-indexer-laxe-b-pour-travailler-sur-plusieurs-faces.md) | Indexer l’axe B pour travailler sur plusieurs faces | P1 | À faire | [07A](07a-exporter-un-fichier-cnc-par-etape-et-par-fraise.md), [09D](09d-simuler-les-mouvements-rotatifs-et-leurs-collisions.md) |
| [09F](09f-repartir-des-motifs-par-angle-et-par-decalage-axial.md) | Répartir des motifs par angle et par décalage axial | P1 | À faire | [09B](09b-synchroniser-la-vue-deroulee-et-la-vue-3d-en-temps-reel.md) |
| [09G](09g-regler-le-raccord-au-passage-de-0-a-360.md) | Régler le raccord au passage de 0° à 360° | P1 | À faire | [09D](09d-simuler-les-mouvements-rotatifs-et-leurs-collisions.md), [09F](09f-repartir-des-motifs-par-angle-et-par-decalage-axial.md) |
| [09H](09h-adapter-la-gravure-et-la-coupe-aux-troncs-de-cone.md) | Adapter la gravure et la coupe aux troncs de cône | P1 | À faire | [09D](09d-simuler-les-mouvements-rotatifs-et-leurs-collisions.md), [09G](09g-regler-le-raccord-au-passage-de-0-a-360.md) |
| [09I](09i-tracer-une-helice-continue-autour-du-brut.md) | Tracer une hélice continue autour du brut | P1 | À faire | [09D](09d-simuler-les-mouvements-rotatifs-et-leurs-collisions.md), [09G](09g-regler-le-raccord-au-passage-de-0-a-360.md) |
| [09J](09j-enchainer-plusieurs-fraises-en-conservant-les-reperes-rotatifs.md) | Enchaîner plusieurs fraises en conservant les repères rotatifs | P1 | À faire | [07B](07b-guider-le-changement-manuel-de-fraise-et-le-recalage.md), [09D](09d-simuler-les-mouvements-rotatifs-et-leurs-collisions.md), [09E](09e-indexer-laxe-b-pour-travailler-sur-plusieurs-faces.md) |

<a id="lot-10"></a>

## 10 · Stratégies avancées et STEP

| ID | Tâche | Priorité | État | Prérequis |
| --- | --- | --- | --- | --- |
| [10A](10a-auditer-les-moteurs-de-trajectoires-du-fork.md) | Auditer les moteurs de trajectoires du fork | P2 | À faire | [00B](00b-constituer-un-corpus-de-non-regression-sans-machine.md), [02A](02a-lire-le-g-code-final-et-reconstituer-les-mouvements.md), [03B](03b-piloter-les-operations-independamment-des-calques.md) |
| [10B](10b-isoler-les-nouvelles-strategies-de-calcul-de-trajectoire.md) | Isoler les nouvelles stratégies de calcul de trajectoire | P2 | À faire | [10A](10a-auditer-les-moteurs-de-trajectoires-du-fork.md), [08A](08a-relire-les-fichiers-exportes-pour-construire-la-simulation.md) |
| [10C](10c-generer-des-poches-avec-ilots-et-passes-concentriques.md) | Générer des poches avec îlots et passes concentriques | P2 | À faire | [07G](07g-lier-lebauche-et-la-finition-avec-une-surepaisseur.md), [07H](07h-prevoir-des-entrees-en-rampe-et-en-helice.md), [10B](10b-isoler-les-nouvelles-strategies-de-calcul-de-trajectoire.md) |
| [10D](10d-fraiser-des-rainures-par-trajectoires-trochoidales.md) | Fraiser des rainures par trajectoires trochoïdales | P2 | À faire | [07H](07h-prevoir-des-entrees-en-rampe-et-en-helice.md), [10C](10c-generer-des-poches-avec-ilots-et-passes-concentriques.md) |
| [10E](10e-adapter-lebauche-a-lengagement-de-la-fraise.md) | Adapter l’ébauche à l’engagement de la fraise | P2 | À faire | [08D](08d-comparer-la-matiere-restante-au-modele-cible.md), [10C](10c-generer-des-poches-avec-ilots-et-passes-concentriques.md), [10D](10d-fraiser-des-rainures-par-trajectoires-trochoidales.md) |
| [10F](10f-reprendre-uniquement-la-matiere-laissee-par-un-outil-precedent.md) | Reprendre uniquement la matière laissée par un outil précédent | P2 | À faire | [07G](07g-lier-lebauche-et-la-finition-avec-une-surepaisseur.md), [08D](08d-comparer-la-matiere-restante-au-modele-cible.md), [10C](10c-generer-des-poches-avec-ilots-et-passes-concentriques.md) |
| [10G](10g-graver-a-profondeur-variable-avec-une-fraise-en-v.md) | Graver à profondeur variable avec une fraise en V | P2 | À faire | [05B](05b-constituer-une-bibliotheque-de-fraises-et-de-porte-outils.md), [08C](08c-afficher-progressivement-la-matiere-retiree-du-brut.md), [10B](10b-isoler-les-nouvelles-strategies-de-calcul-de-trajectoire.md) |
| [10H](10h-finir-un-relief-3d-selon-la-hauteur-de-crete-souhaitee.md) | Finir un relief 3D selon la hauteur de crête souhaitée | P2 | À faire | [07G](07g-lier-lebauche-et-la-finition-avec-une-surepaisseur.md), [08D](08d-comparer-la-matiere-restante-au-modele-cible.md), [10B](10b-isoler-les-nouvelles-strategies-de-calcul-de-trajectoire.md) |
| [10I](10i-importer-des-pieces-step-en-conservant-leurs-unites.md) | Importer des pièces STEP en conservant leurs unités | P2 | À faire | [04A](04a-importer-les-svg-a-leurs-dimensions-reelles.md), [10A](10a-auditer-les-moteurs-de-trajectoires-du-fork.md) |
| [10J](10j-creer-des-operations-depuis-les-faces-et-aretes-step.md) | Créer des opérations depuis les faces et arêtes STEP | P2 | À faire | [07I](07i-percer-une-serie-de-trous-avec-debourrage.md), [10C](10c-generer-des-poches-avec-ilots-et-passes-concentriques.md), [10I](10i-importer-des-pieces-step-en-conservant-leurs-unites.md) |

<a id="lot-11"></a>

## 11 · Projets hybrides CNC et laser

| ID | Tâche | Priorité | État | Prérequis |
| --- | --- | --- | --- | --- |
| [11A](11a-partager-un-repere-de-piece-entre-la-cnc-et-le-laser.md) | Partager un repère de pièce entre la CNC et le laser | P2 | À faire | [01B](01b-calculer-les-courses-utiles-avec-quick-swap-et-les-renforts.md), [03B](03b-piloter-les-operations-independamment-des-calques.md) |
| [11B](11b-calibrer-le-decalage-entre-les-deux-tetes.md) | Calibrer le décalage entre les deux têtes | P2 | À faire | [11A](11a-partager-un-repere-de-piece-entre-la-cnc-et-le-laser.md) |
| [11C](11c-ordonner-les-etapes-de-fabrication-hybride.md) | Ordonner les étapes de fabrication hybride | P2 | À faire | [03C](03c-rendre-lhistorique-et-les-commandes-annuler-et-retablir-fiables.md), [11A](11a-partager-un-repere-de-piece-entre-la-cnc-et-le-laser.md) |
| [11D](11d-exporter-des-fichiers-separes-et-une-fiche-de-montage.md) | Exporter des fichiers séparés et une fiche de montage | P2 | À faire | [02E](02e-lier-les-controles-au-fichier-reellement-envoye.md), [07A](07a-exporter-un-fichier-cnc-par-etape-et-par-fraise.md), [11B](11b-calibrer-le-decalage-entre-les-deux-tetes.md), [11C](11c-ordonner-les-etapes-de-fabrication-hybride.md) |
| [11E](11e-guider-le-changement-de-tete-et-la-reprise-du-projet.md) | Guider le changement de tête et la reprise du projet | P2 | À faire | [01D](01d-controler-le-repere-de-travail-et-les-deplacements-manuels.md), [11D](11d-exporter-des-fichiers-separes-et-une-fiche-de-montage.md) |

<a id="lot-12"></a>

## 12 · Générateurs paramétriques

| ID | Tâche | Priorité | État | Prérequis |
| --- | --- | --- | --- | --- |
| [12A](12a-creer-une-bibliotheque-de-generateurs-parametriques.md) | Créer une bibliothèque de générateurs paramétriques | P2 | À faire | [03A](03a-organiser-le-dessin-en-calques-nommes.md), [03B](03b-piloter-les-operations-independamment-des-calques.md), [04A](04a-importer-les-svg-a-leurs-dimensions-reelles.md), [05A](05a-centraliser-les-matieres-et-les-epaisseurs-mesurees.md) |
| [12B](12b-generer-des-boites-a-assembler-et-leurs-couvercles.md) | Générer des boîtes à assembler et leurs couvercles | P2 | À faire | [12A](12a-creer-une-bibliotheque-de-generateurs-parametriques.md), [06A](06a-mesurer-la-largeur-de-coupe-et-choisir-un-jeu-dassemblage.md), [04I](04i-repartir-automatiquement-les-pieces-sur-plusieurs-plaques.md) |
| [12C](12c-dessiner-des-charnieres-flexibles-et-des-bandes-dessai.md) | Dessiner des charnières flexibles et des bandes d’essai | P2 | À faire | [12A](12a-creer-une-bibliotheque-de-generateurs-parametriques.md), [06A](06a-mesurer-la-largeur-de-coupe-et-choisir-un-jeu-dassemblage.md) |
| [12D](12d-composer-des-textes-droits-courbes-et-des-plaques-gravees.md) | Composer des textes droits, courbes et des plaques gravées | P2 | À faire | [12A](12a-creer-une-bibliotheque-de-generateurs-parametriques.md), [04E](04e-regler-lepaisseur-des-traits-et-les-convertir-en-contours.md) |
| [12E](12e-generer-des-codes-qr-vectoriels-verifiables.md) | Générer des codes QR vectoriels vérifiables | P2 | À faire | [12A](12a-creer-une-bibliotheque-de-generateurs-parametriques.md), [05C](05c-associer-les-reglages-a-la-machine-au-materiau-et-a-loutil.md) |
| [12F](12f-decliner-des-textes-et-des-numeros-de-serie-en-matrice.md) | Décliner des textes et des numéros de série en matrice | P2 | À faire | [12D](12d-composer-des-textes-droits-courbes-et-des-plaques-gravees.md), [12E](12e-generer-des-codes-qr-vectoriels-verifiables.md), [04I](04i-repartir-automatiquement-les-pieces-sur-plusieurs-plaques.md) |
| [12G](12g-generer-des-gabarits-de-percage-des-disques-et-des-rosaces.md) | Générer des gabarits de perçage, des disques et des rosaces | P2 | À faire | [12A](12a-creer-une-bibliotheque-de-generateurs-parametriques.md), [04F](04f-editer-les-noeuds-mesurer-et-positionner-les-motifs.md) |

<a id="lot-13"></a>

## 13 · Interface et performances

| ID | Tâche | Priorité | État | Prérequis |
| --- | --- | --- | --- | --- |
| [13A](13a-simplifier-les-espaces-de-travail-cnc-et-laser.md) | Simplifier les espaces de travail CNC et laser | P2 | À faire | [01A](01a-decrire-les-configurations-materielles-de-la-famille-a350.md), [03B](03b-piloter-les-operations-independamment-des-calques.md) |
| [13B](13b-detacher-redimensionner-et-memoriser-les-panneaux.md) | Détacher, redimensionner et mémoriser les panneaux | P2 | À faire | [13A](13a-simplifier-les-espaces-de-travail-cnc-et-laser.md) |
| [13C](13c-integrer-un-theme-sombre-natif-et-ameliorer-la-lisibilite.md) | Intégrer un thème sombre natif et améliorer la lisibilité | P2 | À faire | [13A](13a-simplifier-les-espaces-de-travail-cnc-et-laser.md) |
| [13D](13d-personnaliser-les-raccourcis-et-les-menus-contextuels.md) | Personnaliser les raccourcis et les menus contextuels | P2 | À faire | [13A](13a-simplifier-les-espaces-de-travail-cnc-et-laser.md) |
| [13E](13e-achever-la-traduction-francaise-et-harmoniser-les-unites.md) | Achever la traduction française et harmoniser les unités | P2 | À faire | [13A](13a-simplifier-les-espaces-de-travail-cnc-et-laser.md) |
| [13F](13f-ameliorer-les-polices-et-stabiliser-la-taille-des-gravures.md) | Améliorer les polices et stabiliser la taille des gravures | P2 | À faire | [03C](03c-rendre-lhistorique-et-les-commandes-annuler-et-retablir-fiables.md), [13A](13a-simplifier-les-espaces-de-travail-cnc-et-laser.md) |
| [13G](13g-rendre-la-console-g-code-lisible-et-exploitable.md) | Rendre la console G-code lisible et exploitable | P2 | À faire | [01C](01c-verifier-la-tete-et-le-montage-a-la-connexion.md), [02A](02a-lire-le-g-code-final-et-reconstituer-les-mouvements.md), [13A](13a-simplifier-les-espaces-de-travail-cnc-et-laser.md) |
| [13H](13h-executer-les-calculs-en-arriere-plan-et-permettre-leur-annulation.md) | Exécuter les calculs en arrière-plan et permettre leur annulation | P2 | À faire | [00B](00b-constituer-un-corpus-de-non-regression-sans-machine.md), [03B](03b-piloter-les-operations-independamment-des-calques.md), [13A](13a-simplifier-les-espaces-de-travail-cnc-et-laser.md) |
