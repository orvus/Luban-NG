# Luban NG · profils et mises à jour

Pour reconnaître une version NG, ouvrir **Aide → À propos de Luban NG**. Le numéro 4.17.11 est hérité de Luban Next. La fenêtre indique aussi le dépôt, la licence et, pour une compilation depuis Git, la révision courte. Le suffixe `-dirty` signale des modifications locales suivies par Git. Une archive dépourvue d’historique ne fournit pas de révision.

| Élément | Comportement de Luban NG |
| --- | --- |
| Distribution | Paquet npm et commande `luban-ng`. Produit et raccourci **Luban NG**. Identifiant `io.github.orvus.lubanng`. Exécutable Windows `Luban-NG.exe`. |
| Installation | Installation NSIS par utilisateur. Aucun remplacement forcé du chemin de Luban Next. Les fichiers de profil NG sont conservés à la désinstallation. |
| Données Electron | Sous-dossier `Luban NG` du répertoire applicatif de l’utilisateur, défini avant le premier accès au magasin de préférences et au verrou mono-instance. Le serveur hérite du même répertoire. |
| Serveur | Dans Electron, écoute en boucle locale et port dynamique en production. En développement, interface sur 18080 et serveur sur 18000. La configuration serveur est `.luban-ng.json` dans le profil Electron ou dans le répertoire personnel en ligne de commande. Les données du serveur autonome sont sous `.luban-ng/` dans son répertoire de travail. |
| Navigateur | Magasins préfixés par `Luban-NG-` et langue `luban-ng-lang`. La remise à zéro cible ces entrées et conserve les données étrangères à NG. |
| Fichiers | Aucune association système revendiquée à l’installation. Ouvrir les projets depuis le menu de l’application. Les formats de projets et extensions G-code sont conservés. Le commentaire identifiant le générateur utilise désormais Luban NG. |
| Communication | Le client de mise à jour logicielle amont, ses appels IPC, Sentry et la collecte Google Analytics sont désactivés dans le logiciel. Aucun fournisseur de mise à jour NG n’est configuré. Les fonctions de réseau liées aux machines, aux polices, aux ressources caméra et au micrologiciel restent distinctes. Utiliser le [lanceur de recette](Development.md#démarrer-avec-un-profil-vierge-et-un-port-factice) pour les essais hors machine. |

## Récupérer quelques préférences

Par défaut, NG démarre avec son propre profil. Aucun répertoire amont n’est parcouru. Une copie est possible à la demande, avant l’ouverture de la première fenêtre.

1. Fermer les applications. Depuis le répertoire de l’exécutable Windows, lancer `& '.\Luban-NG.exe' --import-preferences` dans PowerShell. Pour un build local, utiliser `npm run start-electron -- --import-preferences` après compilation.
2. Choisir le **répertoire** du profil source qui contient `editor.json` ou `machine.json`. Le dialogue de confirmation donne les deux chemins. L’option par défaut annule la copie.
3. Choisir **Copier** pour importer les dimensions des panneaux de listes d’objets et de parcours, la prévisualisation automatique et la visibilité de la console. L’application n’importe ni identifiants, ni sessions, ni réglages d’usinage, ni adresses de machines.
4. Si des valeurs changent, l’application indique le dossier de sauvegarde `.ng-preferences-…` dans le profil NG. Son fichier `previous.json` contient uniquement les valeurs NG remplacées. Une valeur `null` désigne une préférence qui n’existait pas.

Sur Windows le profil NG se trouve sous `%APPDATA%\Luban NG`, sur macOS dans `~/Library/Application Support/Luban NG` et sur Linux dans `$XDG_CONFIG_HOME/Luban NG` ou par défaut `~/.config/Luban NG`. Le profil d’origine reste disponible pour son application.

### Retour arrière

Fermer NG et conserver une copie privée des deux fichiers de préférences actuels. Pour chaque entrée de `previous.json`, ouvrir le fichier NG du même nom. Dans `state`, restaurer la valeur au chemin indiqué, en séparant les niveaux au point. Par exemple, `objectListSize.width` désigne `state.objectListSize.width`. Supprimer uniquement la propriété finale si la sauvegarde contient `null`. Ne pas remplacer un fichier de profil complet par cette sauvegarde partielle.

## Contrôles de coexistence

```bash
./node_modules/.bin/tape -r @babel/register test/ngPreferences.js test/ngIdentity.js
```

Les tests couvrent les confirmations, les chemins avec espaces, les profils imbriqués, la sauvegarde, une erreur sur la deuxième écriture et la restauration des données déjà modifiées. Un démarrage simulé exerce le module principal avec une réponse de version supérieure, un téléchargement annoncé et une panne réseau. Le serveur est simulé. Les contrôles exigent l’absence de toute demande de mise à jour ou d’installation.

Le [workflow Windows](../.github/workflows/ng-foundations.yml) prévoit un essai supplémentaire sur une machine GitHub jetable. Il installe en silence un paquet local, vérifie les raccourcis et les fichiers témoins puis le désinstalle. Depuis 00D, le [mode d’essai explicite](ci-ng.md) conserve le paquet non signé pendant sept jours. Les profils et associations sont des témoins synthétiques. Le bilan d’exécution figure dans la [recette des fondations](validation-00abc.md).

## Fenêtre avant et après

Rendu des composants React sous Electron Linux en français, 900 × 540, sans projet chargé. La première capture montre la fenêtre héritée de Luban Next. La seconde provient de la révision NG `2a355858b20a`.

![Fenêtre de mise à jour héritée](media/fondations/avant.png)

![À propos de Luban NG avec provenance de la compilation](media/fondations/apres.png)
