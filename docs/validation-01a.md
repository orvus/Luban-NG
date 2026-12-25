# 01A · Profils matériels de la famille A350

## Utilisation

Dans les réglages de Luban NG, sélectionner la famille A350 et la CNC 200 W ou le laser 10 W. Ouvrir un projet à plat ou rotatif. Dans le panneau de droite, choisir **Profil matériel**, nommer le montage puis déclarer la variante, le plateau et les deux kits. Laisser **À confirmer** pour les éléments inconnus.

**Enregistrer et appliquer** mémorise le profil sur cet ordinateur et l’associe au projet. Un autre projet du même atelier et du même mode peut reprendre le profil avec **Appliquer au projet**. Les autres montages restent disponibles dans leur atelier. Le choix reste explicite à chaque ouverture d’un ancien fichier.

Modifier un profil local incrémente sa révision. Chaque projet sauvegardé garde sa propre copie. Une ancienne révision ouverte depuis un projet peut être enregistrée comme nouveau profil sous un autre nom. **Annuler** et **Rétablir** dans l’éditeur changent l’association au projet. La bibliothèque locale reste disponible.

Le profil documente le montage déclaré. L’opérateur doit vérifier le montage réel et les réglages de la machine avant utilisation. Le message affiché dans l’éditeur est un avertissement, sans blocage de l’export. Le calcul des courses utiles relève de [01B](tasks/01b-calculer-les-courses-utiles-avec-quick-swap-et-les-renforts.md).

## Données conservées

Sur la base `0b5ed6a`, les trois variantes partagent l’identifiant `Snapmaker 2.0 A350`. Un ancien identifiant `A350` ou `SM2-L` indique la famille seule. La variante est un champ séparé du profil. La tête et le mode proviennent de l’atelier actif. Le choix d’un profil ne modifie ni les réglages globaux, ni le matériel, ni les dimensions du projet.

- Le magasin local `machineStore` conserve les profils nommés sous `a350HardwareProfiles`. L’ouverture d’un projet ne remplace aucun profil local.
- Le projet enregistre une copie dans `machineInfo.hardwareProfile` avec schéma, identifiant, révision, nom, identifiants de machine et de tête, mode, variante, plateau, accessoires et version du catalogue.
- [Le module des profils](../src/app/machines/a350-profile.ts) rattache les valeurs nominales à [la définition A350](../src/app/machines/snapmaker-a350.ts) dans sa révision `7e242269`. Le niveau `catalogue` indique une valeur du logiciel. Le niveau `declared` renvoie à la révision saisie par l’opérateur. Une donnée absente ou une version de catalogue différente garde le niveau `unknown`.
- Les limites CNC restent inconnues. Les bornes laser et les décalages de kits du catalogue ne sont ni appliqués ni additionnés. Aucun champ importé ne confirme une capacité, le micrologiciel ou un canal de commande.
- Un profil illisible ou de schéma inconnu déclenche un avertissement. Il est écarté de la prochaine sauvegarde. Conserver l’original et utiliser **Enregistrer sous** pour travailler sur une copie de ce type de projet.

## Tests reproductibles sous Linux

Après préparation de la plateforme, exécuter le [test Tape](../test/hardwareProfiles.js).

```bash
./node_modules/.bin/tape -r @babel/register test/hardwareProfiles.js
```

Les 119 assertions ont réussi. Les [quatre profils synthétiques](../test/fixtures/ng/profiles.json) ont traversé les actions de sauvegarde et de récupération de projet et l’historique de Luban. Les fichiers, l’éditeur géométrique et les services externes étaient simulés en mémoire.

| Profil | Variante déclarée | Plateau | Quick Swap | Renforts | Révision relue |
| --- | --- | --- | --- | --- | --- |
| CNC 200 W à plat | A350 | CNC | À confirmer | Absent | 2 |
| CNC 200 W en rotatif | A350T | CNC | Absent | À confirmer | 1 |
| Laser 10 W à plat | F350 | Laser | Absent | Absent | 3 |
| Laser 10 W en rotatif | À confirmer | À confirmer | À confirmer | À confirmer | 1 |

La pièce témoin de 25,4 × 7 mm à X = 4,25 mm et Y = 3 mm a conservé sa transformation, son verrouillage, sa visibilité et la référence de son opération. Le contrôle compare les nombres sérialisés sans arrondi. Le cylindre de diamètre 40 mm et de longueur 60 mm garde ses dimensions.

| Scénario | Observation |
| --- | --- |
| Révision modifiée, annulation puis rétablissement | Révision précédente puis nouvelle révision retrouvées. Le G-code antérieur est retiré. |
| Ancien fichier identifié par `A350` | L’alerte `missing` remplace le profil précédent. Aucune variante ni aucun kit n’est déduit. La source conserve ses données. |
| Schéma 99 | Alerte `invalid`, aucune installation locale, géométrie conservée. |
| Tête modifiée, mode incompatible ou génération en cours | Liaison refusée. L’état du projet reste inchangé. |
| Fichier comportant une prétendue confirmation | La confirmation et les valeurs de course étrangères sont écartées. |

ESLint ciblé a réussi. Stylint ciblé signale deux avertissements sur la propriété CSS `grid-gap`, sans erreur.

## Vérification de l’interface

Le banc Electron isolé sous Linux a rendu le composant partagé `ProjectRightView` et les onglets réels avec les traductions de l’application. Les widgets extérieurs au panneau, le magasin local et les actions Redux étaient remplacés pour cette capture. Le test Tape couvre séparément les actions réelles. Aucun périphérique ni serveur de machine n’était utilisé.

Les deux images montrent le même cadrage de 350 × 182 pixels dans une fenêtre de 640 × 570, zoom à 100 %, en français. L’entrée synthétique représente un projet CNC à plat sans profil.

| Avant | Après |
| --- | --- |
| ![Onglets initiaux](media/profils/01A-avant.png) | ![Avertissement pour un ancien projet](media/profils/01A-apres.png) |

| CNC 200 W à plat | Laser 10 W en rotatif |
| --- | --- |
| ![Saisie CNC](media/profils/01A-profil-cnc.png) | ![Saisie laser](media/profils/01A-profil-laser.png) |

Le banc a testé les deux combinaisons restantes en anglais et la fenêtre étroite de 540 × 560. Espace ouvre le panneau. Le bouton de sauvegarde reste désactivé si le nom est vide. Échap annule la saisie et replace le focus sur le bouton. La réouverture après enregistrement restitue le nom et les options, puis une modification crée la révision 2. Aucun défilement horizontal du formulaire n’a été observé.

La recette ciblée ne couvre pas l’ouverture d’une archive sur disque dans l’application complète, le redémarrage du poste, l’interface Windows ou une mesure physique. Les profils ne modifient aucun calcul de trajectoire, ni les passes, ni l’angle B, ni le protocole de connexion. Les essais de transport série et réseau, de perte de connexion et de déplacement matériel restent hors du périmètre de cette fiche.

## Contrôle complet de la branche

Sur la base `0b5ed6a`, `bash scripts/verify.sh full` a réussi sous Linux avec Node 20.19.6 et npm 9.9.4. Les 39 tests Python et les 819 assertions Tape passent. ESLint a signalé 310 avertissements et Stylint 333, dont deux pour la propriété CSS `grid-gap` du panneau. Aucune erreur de style.

La compilation de production `npm run build` du code de [1637df3](https://github.com/orvus/Luban-NG/commit/1637df32d2233a8904353d7c85eca6ad314b956d) a réussi sous Linux. Webpack a émis trois avertissements sur la taille des fichiers et les performances. Aucun paquet installé ni essai sur machine pour cette branche.
