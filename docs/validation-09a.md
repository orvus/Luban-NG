# 09A · Repère rotatif du laser et de la CNC

Cette branche part de `develop` à la révision `bed8158`. Les essais couvrent les ateliers CNC 200 W et laser 10 W de la famille A350 sous Linux, avec Node 20.19.6. Aucun périphérique n’a été ouvert. Le montage réel, le firmware et la conservation du zéro B sur la machine restent à confirmer.

## Utilisation

1. Dans les paramètres du projet, choisir le cylindre et renseigner le diamètre mesuré et la longueur en millimètres. Ces deux champs alimentent le dessin, le générateur et le repère.
2. Choisir le profil matériel rotatif adapté à la tête. Ouvrir **Repère rotatif** au-dessus du développé. Renseigner le décalage axial Y, l’angle du trait d’origine, le sens et la référence Z. Les entrées décimales acceptent la virgule ou le point.
3. Vérifier le tableau des quarts de tour. Si les trois coordonnées machine du zéro de travail sont connues, les saisir pour projeter le point de surface. Sans ces mesures, sa position machine reste inconnue. Les corrections de course des kits servent à comparer ce point aux bornes connues du profil. Elles ne déplacent pas l’origine.
4. Confirmer le zéro pour appliquer la convention au prochain fichier généré. La prévisualisation du dessin conserve le repère local. Les décalages de montage interviennent lors de l’assemblage du fichier. Le bouton **Signaler la perte du zéro B** retire le fichier généré et invalide toute génération en cours.

Les deux captures montrent le même projet synthétique CNC, avec un brut de 40 × 90 mm. La vue React du panneau est rendue dans Electron sous Linux, avec un magasin de démonstration et les autres widgets isolés.

| Avant | Après |
| --- | --- |
| ![Panneau d’origine](media/rotatif/09A-avant.png) | ![Accès au repère rotatif](media/rotatif/09A-apres.png) |

![Sens inverse et décalage des repères](media/rotatif/09A-reglages.png)

## Convention et compatibilité

[Le calcul partagé](../src/shared/lib/rotaryFrame.js) prend une abscisse déroulée X en mm, le diamètre extérieur D en mm et un sens s égal à +1 ou −1. Il calcule B en degrés par `B = B₀ + s × 360 X / (π D)`. La conversion inverse utilise `X = (B − B₀) π D / (360 s)`. Aucun angle n’est ramené au premier tour. La cote Y est décalée de Y₀. En CNC, la cote Z vaut `D/2 − profondeur` depuis l’axe et `−profondeur` depuis la surface. Les retraits suivent le même changement d’origine. En laser, la référence décrit la surface projetée. Elle ne commande pas la mise au point et ne modifie pas les incréments Z relatifs entre passes.

Les générateurs locaux et Lunar produisent déjà des angles. Le [worker d’assemblage](../src/server/services/task-manager/workers/generateGcode.js) applique seulement le sens et les décalages aux angles placés, une fois par chemin. Il recalcule les bornes pour tenir compte de l’inversion et de la référence Z. Les noms historiques `min_b(mm)` et `max_b(mm)` contiennent toujours des degrés. Les commentaires `rotary_*` ajoutés aux fichiers personnalisés décrivent la révision et les conventions, sans envoyer de commande de réglage.

Le [projet](../src/app/flux/project/index.ts) enregistre le repère sous `machineInfo.rotaryFrame`, avec la révision du profil. Une ancienne archive sans ce champ conserve la convention Luban. Les coordonnées du dessin ne sont pas migrées. Un repère personnalisé relu, perdu ou restauré par l’historique nécessite une nouvelle confirmation. La génération est refusée en cas d’origine, de diamètre, de longueur ou de profil discordant. Une déclaration endommagée ne réactive pas automatiquement l’ancienne convention. Le dialogue propose une remise explicite à cette convention.

## Résultats reproductibles

```bash
./node_modules/.bin/tape -r @babel/register test/ngReferences.js test/hardwareProfiles.js test/rotaryGeneration.js test/operationPlan.js test/materialOperations.js
./node_modules/.bin/eslint $(git ls-files -mo --exclude-standard | grep -E '\.(ts|tsx|js)$')
./node_modules/.bin/stylint src/app/ui/pages/CncLaserShared/rotary-frame.styl
```

Les 564 assertions ciblées ont réussi. ESLint et Stylint n’ont signalé aucune erreur. Le contrôle visuel isolé couvre le français et l’anglais, la saisie des décimales, l’inversion du sens, l’annulation par Échap, le refus d’un triplet machine partiel, la perte du zéro et l’absence du panneau à plat.

Les [témoins exportés](../test/ngReferences.js) utilisent un cylindre de diamètre 40 mm et de longueur 60 mm. Pour les deux ateliers, la relecture indépendante 02A des octets donne les angles suivants, avec Y₀ = 2,5 mm. Les lignes incluent le départ, les mouvements combinés B–Y, un franchissement de deux tours et un changement de sens.

| X déroulé (mm) | B direct sans décalage (°) | B relu avec sens inverse et B₀ = 12,5° (°) | Y relu (mm) |
| --- | ---: | ---: | ---: |
| 0 | 0 | 12,5 | 2,5 |
| 10π | 90 | −77,5 | 2,5 |
| 20π | 180 | −167,5 | 3,5 |
| 30π | 270 | −257,5 | 2,5 |
| 40π | 360 | −347,5 | 3,5 |
| 90π | 810 | −797,5 | 2,5 |
| −10π | −90 | 102,5 | 3,5 |

- Le quart et le tour complet sont exacts. Après sérialisation à 0,01°, l’erreur inverse reste inférieure à 0,002 mm. Le demi-pas à ce diamètre représente environ 0,00175 mm. Les valeurs de diamètre nulles, négatives ou non finies sont refusées.
- À 1,25 mm de profondeur, Z vaut 18,75 mm depuis l’axe ou −1,25 mm depuis la surface. L’angle reste identique. Pour un zéro de travail mesuré en (150, 120, 50) et Y dessiné à 8 mm, le second cas donne (150, 130,5, 48,75) en coordonnées machine.
- Les [tests du projet](../test/hardwareProfiles.js) vérifient la conservation des modèles et opérations, la réouverture et l’annulation. Le [test de demande de génération](../test/rotaryGeneration.js) écarte aussi une réponse tardive après perte du zéro.
- LunarTPP 1.4.9 fourni avec le projet a traité hors ligne un segment SVG de 10π × 4 mm centré, aux deux têtes. Les [deux sorties JSON](../test/fixtures/ng/rotary-engine.json) contiennent B = −45°, 45°, 0° et un `G92 B0` final. Les fichiers personnalisés relus donnent 57,5°, −32,5°, 12,5°. Les mots CNC `F560` et laser `S25` restent inchangés. Le lecteur signale une couverture incomplète sur `M2000`. La fin de fichier comporte `M5`, sans preuve de l’arrêt physique.

## Revue et limites

L’ancien [générateur local](../src/server/lib/ToolPath/index.js) réduisait le B de fin de parcours modulo 360. Il garde désormais la valeur cumulée. Lors d’une pose personnalisée, l’ancien recalage terminal est retiré et un changement de repère intermédiaire est refusé. Le traitement personnalisé couvre les trajectoires linéaires absolues du dialecte natif testé. Les arcs, les chemins relatifs et Grbl sont refusés pour ce mode. Les anciens flux sans repère personnalisé conservent leurs sérialiseurs.

Le calcul local des avances suppose que l’interpolateur combine des millimètres et des degrés par minute. Il compare la longueur dans cet espace à celle de l’arc développé combiné aux déplacements linéaires. L’essai couvre une rotation pure et une rotation avec translation. Le fichier ne certifie ni la convention du firmware, ni la vitesse effective, ni la durée physique. L’estimation de temps du générateur reste inchangée.

La projection du point de surface ne contrôle pas les dégagements de l’outil, de la pince, du mandrin, des mors ou de la contre-pointe sur la trajectoire. Les opérations multifraises rotatives restent exclues par le contrôle existant. Les essais de cette fiche ne comprennent ni validation matérielle ni contrôle Windows. La branche est proposée en revue logicielle.
