# Vérifier le montage et les mouvements sur A350

Base `bed8158`, Linux, Node 20.19.6. Contrôles hors machine, sur un profil fictif « Atelier ». Les versions, les cotes et la combinaison de kits du scénario servent à provoquer les écarts. Elles ne constituent pas une configuration préconisée.

## 01C · Montage au départ et à la reprise

Dans l’atelier CNC ou laser, ouvrir **Profil matériel** pour modifier la déclaration. Le mécanisme de 01A invalide les parcours et le G-code concernés. Régénérer le fichier et le charger à nouveau. Les anciennes entrées de l’espace de travail gardent la révision pour laquelle le fichier avait été produit. Une modification du profil ne les réaffecte pas au nouveau montage.

| Étape simulée | Observation attendue | Décision |
| --- | --- | --- |
| Projet CNC à plat sans connexion | Déclaration conservée, aucun relevé | Édition disponible |
| Série 1, CNC 200 W, firmware absent | La version par défaut du contrôleur reste inconnue | Vérification manuelle |
| Accessoire sans réponse ou statut inactif | À confirmer | Aucune absence déduite |
| Perte de la liaison | Relevé écarté | Ancienne confirmation refusée |
| Wi-Fi 2, réponse partielle | Tête et firmware à confirmer | Les champs manquants ne sont pas repris de la série 1 |
| Trame tardive de la série 1 | Wi-Fi 2 inchangé | Aucun départ |
| Wi-Fi 2, laser 10 W, même document CNC | CNC 200 W → Laser 10 W | Départ et reprise bloqués |
| Changement de tête, de fichier ou de profil pendant le dialogue | Décision périmée | Aucune commande de travail |
| Montage concordant, vérification explicite | Consentement à usage unique | Un seul appel au faux transport |

L’identifiant de la tentative est attaché aux événements Marlin série et HTTP. Les modules actifs 519, 522 et 6 renseignent respectivement Quick Swap, renforts et rotatif. Les informations du contrôleur, les réglages locaux et la révision du fichier restent distincts. Un nom de série générique ne démontre ni variante, ni capacité de firmware. Les autres protocoles et l’impression 3D ne font pas partie de cette recette. Un fichier importé ne restaure aucune confirmation. Les contrôles de sélection et la confirmation interviennent avant la mesure laser liée au départ, puis la décision est revérifiée au lancement.

[Avant](media/controles/01C-avant.png) · [Après reconnexion simulée](media/controles/01C-apres.png)

## 02B · Contrôle du G-code final

Générer le G-code dans le projet, puis choisir **Contrôler le G-code final**. Indiquer les coordonnées initiales dans le repère pièce, la position du zéro pièce dans le repère machine et les courses effectivement vérifiées pour ce montage. Les estimations de 01B restent consultables séparément. Ne pas soustraire une deuxième fois le décalage d’un kit. Les champs laissés vides restent inconnus. Le contrôle ne déplace aucun axe.

- Les mouvements sont lus dans le fichier final par le worker, sans se fier aux extrêmes de l’en-tête. Les fichiers natifs sont initialement en mm. Le lecteur applique G20/G21 et conserve B en degrés continus.
- Le repère pièce initial sert de référence. Ajouter le décalage actif, puis la position du zéro pièce pour obtenir les coordonnées machine. G92 déplace les coordonnées sans déplacer la pointe. Le lecteur accepte dans `frames` les translations connues G54 à G59 relatives au repère initial. Le formulaire ne suppose aucune translation non renseignée.
- À plat, la pièce fournit XY selon le mode d’origine et les dimensions du projet. Les bornes Z vérifiées de la machine sont aussi exprimées dans le repère pièce. En CNC, renseigner la cote de surface Z et l’épaisseur. Laisser la marge vide interdit toute traversée. Une valeur de zéro autorise exactement la face inférieure pour l’opération concernée. Le contrôle en rotatif n’assimile ni diamètre ni développé à une limite d’axe, et ne valide pas la profondeur dans un cylindre.
- Le générateur mémorise le numéro de la première ligne de chaque opération sans modifier les octets exportés. Les numéros suivent l’ordre des opérations générées. Le worker associe la permission de surcoupe à ces informations indépendantes du texte des commentaires.
- Le calcul `GcodeLimits.check(event)` restitue tous les écarts de l’événement. L’écran compte les écarts, montre les vingt premiers et donne le premier exemple de chaque incertitude par repère et axe. Un rapport incomplet n’autorise aucune conclusion sur les points inconnus.
- Il s’agit du trajet de la pointe. Les collisions du porte-outil, la pince, les brides, le mandrin, la capacité réelle du firmware et la validité d’un envoi restent hors de ce calcul. Le contrôle est consultatif et ne remplace pas la vérification du montage.

[Exemple de traversée imprévue](media/controles/02B-controle.png)

### Valeurs de référence indépendantes

| Cas | Résultat attendu |
| --- | --- |
| Origine au centre, X pièce dans [−50, 50], zéro machine à 50 | X = 50 atteint la borne machine 100 |
| Retour après G92, X = 40,1 avec translation +10 | 50,1 sur la pièce et 100,1 sur la machine |
| Origine en coin et X = −0,1 | Dépassement de 0,1 mm |
| Passage G54 → G55 puis G92.1, G55 à +20 | X = 31 donne 51 sur la pièce |
| Arc horaire de (−10, 41) à (10, 41), rayon 10 | Sommet Y = 51 à la ligne 5 malgré l’en-tête à 49 |
| Surface Z = 0, épaisseur 5, surcoupe autorisée 0,2 | Z = −5,2 accepté pour la découpe et refusé pour la poche |
| Rapide à Z = −1 | Signalement sous la surface |
| B = 360 puis +1 en mode relatif et en pouces | 361°, dépassement de 1° pour une borne à 360° |

## Recette logicielle

- `node_modules/.bin/tape -r @babel/register test/{gcodeLimits,gcodeTrace,a350Connection,a350Reach,ngReferences}.js` a validé 247 assertions. Le test du worker utilise un flux de données en mémoire. Les quatre exports couvrent laser et CNC, à plat et en rotatif, avec contrôle des octets, des repères et des lignes de chaque opération.
- ESLint ciblé sur les sources modifiées et Stylint sur `hardware-profile.styl`, sans erreur. Les avertissements de style hérités sont conservés.
- Electron sous Xvfb avec le panneau réel, un magasin Redux de démonstration et la lecture d’un fichier simulé, sans réseau. Même cadrage de 350 × 650 pour les deux captures du panneau. Ouverture au clavier, Échap et réouverture, refus d’une marge négative, traversée à −5 mm puis autorisation explicite. Scénarios CNC à plat en français, laser rotatif en français, CNC rotatif et laser à plat en anglais. Le harnais remplace le gestionnaire de workers et fournit les octets au vrai calcul.
- Essai complémentaire du vrai `Pool.worker.js` compilé par webpack dans un Worker Electron local avec l’option `nodeIntegrationInWorker` de Luban. Deux mouvements en millimètres absolus, dont un vers X51 Z−6, remontent sur la ligne 3 de l’opération `cut` les trois écarts attendus. X dépasse 50 en coordonnées de travail et 100 en coordonnées machine après décalage de 50. Z franchit la limite de −5,2 mm. Le test utilise un fichier en mémoire, sans réseau ni matériel. Le mode navigateur sans Node dans les workers n’est pas couvert par ce résultat. Le module de flux historique y requiert `process` au chargement.
- Restent à vérifier dans une installation complète les dialogues de départ et de reprise, la liaison entre l’interface et le pool de workers, les équipements réels et Windows. Aucune commande physique n’a été envoyée pendant les essais.
