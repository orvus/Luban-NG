# Recette des fondations · 00A, 00B et 00C

Les essais portent sur la préparation de projets et le logiciel. Aucune machine n’a reçu de commande. L’assistant a été configuré sur la famille Snapmaker 2.0 A350/A350T/F350, le laser 10 W et la CNC 200 W. Ce choix de test ne confirme ni la variante exacte, ni le micrologiciel, ni les courses physiques de l’équipement.

**État du lot.** La [vérification Windows x64 de la révision 9dcd131](https://github.com/orvus/Luban-NG/actions/runs/51683430713) a réussi jusqu’à la désinstallation. Les critères logiciels de 00B et de 00C sont cochés. Ces fiches restent en revue en raison du prérequis commun 00A. Les deux vérifications restantes sont le parcours graphique sous Windows et le démarrage dans un clone WSL indépendant.

## 00A · Reproduire le poste de développement

Les [instructions communes](Development.md) relient la préparation des clones [Windows](Environment-Windows.md) et [WSL](Environment-Linux.md) à la sonde `python3 -B scripts/doctor.py`. Le rapport JSON distingue un sous-module absent, une mauvaise révision et une bibliothèque d’architecture ou d’ABI incompatible.

| Essai | Résultat observé |
| --- | --- |
| Linux x64 | Node 20.19.6, npm 9.9.4, Python 3.12.16 et Fontconfig 2.15.0. Trois révisions de sous-modules conformes. Plateforme compilée. Electron 15.5.7 charge les deux modules natifs sous ABI 98 et ouvre puis ferme le port factice. |
| Windows x64 | [Première exécution](https://github.com/orvus/Luban-NG/actions/runs/51681979526) interrompue par l’absence de `distutils` pendant la compilation native. Le test de gitlinks produisait aussi des fins de ligne CRLF. Après préparation de setuptools et passage des enregistrements à Git en octets, la [seconde exécution](https://github.com/orvus/Luban-NG/actions/runs/51682480035) a validé les dépendances, la plateforme, la sonde et Tape avant de révéler 162 erreurs de fins de ligne dans les sous-modules. Sur le [runner de la révision 9dcd131](https://github.com/orvus/Luban-NG/actions/runs/51683430713), la conservation des LF dès le clonage a permis de valider aussi ESLint et Stylint. |
| WSL | Procédure distincte documentée. Pas de session WSL dans l’environnement de validation Linux. |

### Ouverture des éditeurs

Dans une copie de développement isolée sous Linux, la fenêtre Electron a atteint l’assistant de premier démarrage puis les deux éditeurs, à plat et en rotatif. Les profils `cnc/200W` et `laser/a350_10w` ont répondu sur le serveur local. Les captures ont été prises en 1440 × 900. Le rendu utilisé pour ce contrôle n’intégrait ni les cartes de sources ni le lint du serveur de développement. L’analyse statique est exécutée séparément.

![Choix des modules dans le profil vierge](media/fondations/profil.png)

| CNC 200 W | Laser 10 W |
| --- | --- |
| [Éditeur CNC](media/fondations/cnc.png) | [Éditeur laser](media/fondations/laser.png) |
| [CNC rotative](media/fondations/cnc-rotatif.png) | [Assistant rotatif laser](media/fondations/laser-rotatif.png) |

**Limites de l’essai.** À cause du blocage des sockets Unix sur ce poste Linux, la copie temporaire de recette a simulé l’obtention du verrou mono-instance. Le code distribué conserve le verrou Electron. L’ouverture simultanée de deux instances n’est donc pas démontrée par ces images. Le premier affichage rotatif a signalé des coordonnées SVG non numériques puis une erreur `clearSelection` sur une référence nulle, avant l’affichage du canevas. Certains libellés de configuration restent en anglais. La sélection des modules ne vaut pas validation d’un parcours.

La recette initiale a aussi relevé une URL de chargement invalide et des demandes externes de ressources sur un poste hors ligne. Le démarrage utilise désormais `loadFile` pour la page locale. Le lanceur de recette fournit une réponse vide pour les actualités et désactive la résolution de noms externes du navigateur. Les ressources et comptes en ligne sont indisponibles pendant cette recette.

## 00B · Quatre références hors machine

Le [registre de référence](regression-00b.md) décrit les entrées, les calculs, les limites et la méthode de révision. Deux exécutions des tests ciblés ont produit 97 assertions identiques, comparées octet par octet. Une mutation du facteur 25,4 et une inversion d’angle échouent sur deux contrôles distincts.

Les références préservent deux écarts du logiciel historique pour les examiner dans les lots suivants.

- [02A](tasks/02a-lire-le-g-code-final-et-reconstituer-les-mouvements.md) doit interpréter les angles B en degrés malgré le suffixe `(mm)` des champs d’en-tête.
- [02B](tasks/02b-verifier-les-courses-et-la-profondeur-sur-chaque-mouvement.md) doit s’appuyer sur les mouvements effectifs. Sur le relief rotatif synthétique, le minimum Z lu vaut 19 mm et l’en-tête indique 0 mm.

## 00C · Coexistence

Le [guide du profil NG](identite-ng.md) détaille les noms, dossiers, ports, associations, consentement et retour arrière. Il compare aussi l’ancienne fenêtre de mise à jour à l’écran **À propos**. Les six scénarios de copie ont été exécutés sous Node et sous le Node intégré à Electron. Le démarrage simulé vérifie l’absence d’abonnement aux annonces de mise à jour amont, y compris sans réseau.

Deux derniers démarrages du rendu réel sous Electron Linux ont utilisé des réponses de boîte de dialogue simulées, un dossier source temporaire nommé avec des espaces et deux profils NG vierges. Dans les deux cas, la navigation a commencé sur le fichier local `loading.html`, puis l’accueil s’est affiché sur la boucle locale. Le refus n’a créé aucune sauvegarde. La confirmation a conservé la largeur témoin de 293 pixels et créé une sauvegarde dans NG. Le contenu source est resté identique et son jeton synthétique n’a pas été repris. Le panneau de ressources distantes reste inaccessible pendant cette recette hors ligne.

## Résultats Windows sur 9dcd131

La machine GitHub Windows Server 2022 x64 a utilisé Node 20.19.6, npm 9.9.4, Python 3.12.10 et Visual Studio 2022. La reconstruction native et le chargement de la plateforme, de `font-scanner` et des liaisons série ont été contrôlés avec Electron 15.5.7, ABI 98. Le port simulé a été ouvert et fermé. Les huit tests de diagnostic et les 700 assertions de l’application passent. Aucune erreur de style, 310 avertissements ESLint et 331 avertissements Stylint.

L’essai NSIS a contrôlé l’exécutable et le raccourci installés pour l’utilisateur. Le binaire installé a chargé les modules natifs du paquet en mode Node. Les fichiers témoins des anciens profils et emplacements d’installation ainsi que les associations `.snapcnc`, `.snaplzr` et `.snap3dp` ont survécu à l’installation et à la désinstallation. Aucun installateur n’a été publié. Cet essai ne valide ni une interaction avec de véritables installations amont, ni l’ouverture des éditeurs dans une session graphique Windows.

## Résultats Linux sur la branche

Le contrôle `bash scripts/verify.sh full` a réussi sur `9dcd131`. Il couvre 110 fiches, 10 contrats, 39 tests Python et 700 assertions Tape. ESLint a relevé 310 avertissements et Stylint 331, sans erreur. Le contrôle TypeScript du serveur, la construction de développement et la compilation du worker ont aussi réussi.

La compilation de production a réussi avec `taskset -c 0,1 npm run build` sur ce poste Linux. Les trois avertissements Webpack concernent la taille des ressources, les points d’entrée et les performances. La présence des fichiers principaux d’Electron, du serveur, du worker et de l’interface a été vérifiée. Le rendu local porte `9dcd13115135-dirty` car les fiches de validation étaient en cours d’édition.

## Vérification reproductible

```bash
python3 -B scripts/doctor.py
bash scripts/verify.sh full
npm run build
```

Le contrôle complet exécute les outils Python, la compilation de la plateforme, Tape, ESLint et Stylint. La dernière commande produit une arborescence applicative locale. Elle n’installe rien sur la machine de l’utilisateur. Le [workflow Windows](../.github/workflows/ng-foundations.yml) vise seulement la branche de travail et les déclenchements manuels. Il ne crée ni tag ni release.
