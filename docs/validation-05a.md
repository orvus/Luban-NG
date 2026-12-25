# Lots de matière et brut du projet

Base `6c4e1f9` avec les profils matériels 01A. Dans les deux ateliers, ouvrir **Lots de matière** sous le profil matériel. La bibliothèque est commune aux ateliers sur ce poste et séparée des préférences machine.

## Utilisation

1. Créer une fiche, remplir la famille, le nom, la référence et les deux épaisseurs. On peut enregistrer une fiche incomplète sans dimension connue. L’application au projet exige au moins une épaisseur positive. Les décimales acceptent la virgule et le point.
2. Choisir l’opération et sa compatibilité pour le montage courant. La déclaration locale vaut uniquement pour cette machine, ce module et le mode à plat ou rotatif. Les nouvelles associations sont inconnues. Reporter la provenance et les réserves dans les notes. Une déclaration ou une découpe passée ne prouve aucune aptitude au laser.
3. Enregistrer la fiche ou l’appliquer. Dupliquer le lot pour conserver la désignation, les précautions et la valeur nominale. Renseigner une nouvelle référence et une nouvelle mesure. La photo, la référence et la mesure du premier lot ne sont pas copiées.
4. Filtrer par texte, disponibilité, favoris ou archives. Une fiche exclue reste modifiable dans la liste complète. Elle est absente des lots disponibles pour cette opération et le bouton d’application est désactivé.
5. Pour une plaque, la mesure remplace la valeur nominale dans le Z du brut. Les parcours existants et l’aperçu doivent être recalculés. Vérifier les profondeurs de coupe séparément. Ni la mise au point, ni les puissances, ni les avances ne sont déduites du lot. Pour un cylindre, les dimensions déclarées dans le projet restent prioritaires. Détacher conserve le brut. Annuler rétablit le lot et le Z précédents.

## Stockage et reprise

Le projet garde une copie de la révision, des deux épaisseurs et des restrictions dans `machineInfo.materialLot`. L’ouverture d’un ancien projet sans lot ne réutilise pas celui du projet précédent. Une fiche locale archivée ou modifiée ne réécrit pas le projet. Si la révision diffère ou manque en local, la boîte propose d’enregistrer une copie et conserve les exclusions des deux versions. Un lot illisible est signalé, sans appliquer de nouvelles dimensions.

La clé locale `Luban-NG-materialLotsV1` est écrite en une fois. Une bibliothèque illisible, modifiée entre-temps ou trop volumineuse empêche l’enregistrement. La vignette locale est réduite à 200 pixels maximum et ne part pas avec le projet. L’import des définitions visibles dans l’atelier s’effectue à l’ouverture du gestionnaire et se conserve au premier enregistrement. L’identifiant du profil et les dimensions explicites sont conservés sans écrire dans les profils livrés. Les catégories CNC d’outils ne deviennent pas des matières. La migration ne déclare aucune compatibilité.

## Vérification hors machine

Exécuter `node_modules/.bin/tape -r @babel/register test/hardwareProfiles.js test/materialOperations.js`. Les tests font passer deux lots de même nom par les réducteurs de projet, leur historique et le contenu JSON d’enregistrement puis de reprise. Ils couvrent les restrictions, les conflits de versions, le quota de stockage et la migration répétée. Le transport des archives est simulé.

Les 235 assertions des profils et des lots, ainsi que les 19 assertions des contrôles d’opération, passent sous Linux. Pour les parcours CNC reconnus, la sélection filtre les types explicitement exclus. Un conflit identifié empêche le calcul. Un simple tracé ne suffit pas à reconnaître un contour usiné. Une trajectoire laser ne permet pas à elle seule de conclure à une gravure ou à une découpe. L’intention déclarée dans le projet reste distincte d’une analyse du fichier final.

### Contrôle de l’interface

Les captures montrent les composants réels du panneau et du dialogue sous Electron 15.5.7 avec un magasin Redux de test et sans connexion réseau. Les scénarios couvrent le clavier, l’annulation sans écriture, le refus d’une exclusion, le favori, l’enregistrement puis la reprise de la mesure. Exécution en français et anglais, en CNC et laser, à plat et en rotatif.

| Avant | Après | Projet avec le lot |
| --- | --- | --- |
| ![Avant](media/matieres/05A-avant.png) | ![Après](media/matieres/05A-apres.png) | ![Épaisseur retenue](media/matieres/05A-projet.png) |

![Deux épaisseurs, lot CP-12 et montage CNC](media/matieres/05A-lot.png)

À vérifier dans l’application Windows complète avec deux archives de projets, dont une historique, et un second profil utilisateur. La recette hors ligne ne couvre pas le sélecteur de photos natif, le conditionnement d’une archive par le serveur ou la machine physique.

## Contrôle global et transport des données

La commande `bash scripts/verify.sh full` valide les 39 tests Python, la compilation de la plateforme et les 954 assertions Tape de la branche. ESLint et Stylint terminent sans erreur. Stylint signale entre autres quatre usages de la propriété CSS `gap`, dont le rendu a été contrôlé sous Electron.

Un contrôle supplémentaire a inséré les fonctions `zipFolder` et `unzipFile` du serveur dans le test de réouverture des deux lots de chaque atelier. Les quatre archives de test contiennent le `config.json` produit par l’enregistrement du projet. Après extraction et réouverture, les références des lots, les deux épaisseurs, les géométries et les opérations restent identiques. Ce contrôle n’exerce pas la copie de toutes les ressources par le serveur.
