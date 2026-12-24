# 00B · Références de non-régression hors machine

## Rejouer le corpus

Après la [préparation du clone](Development.md), lancer les commandes à la racine dans Bash ou Git Bash. Pour la suite complète, les dépendances natives utilisées par Node doivent être disponibles pour sa propre ABI. Le test ciblé ne charge aucune police système.

```bash
set -e
npm run build:platform
out=$(mktemp -d)
trap 'rm -rf "$out"' EXIT
for n in 1 2; do
    ./node_modules/.bin/tape -r @babel/register test/ngReferences.js test/gerberIsolation.js test/marlin.js > "$out/$n.tap"
    tail -n 6 "$out/$n.tap"
done
cmp "$out/1.tap" "$out/2.tap"
npm test
npm run lint
```

Le motif `test/*.js` de `npm test` découvre les trois fichiers. Chercher les quatre intitulés `00B | laser-flat`, `00B | laser-rotary`, `00B | cnc-flat` et `00B | cnc-rotary` dans la sortie. Pour contrôler le système de construction, lancer séparément `npm run build` dans une copie jetable. Cette commande prépare les sorties de production. Elle est distincte de la compilation de la seule plateforme.

## Corpus v1 et résultat métier

Les données originales de [test/fixtures/ng](../test/fixtures/ng/) sont synthétiques, créées pour ce dépôt et réutilisables sous sa licence AGPL-3.0. Les quatre projets décrivent les entrées, la tête, le placement, les opérations et les positions attendues dans `projects.json`. Ils utilisent la famille A350, un repère de pièce en bas à gauche et le dialecte Marlin. Aucune valeur ne constitue une consigne d’atelier.

| Projet | Entrée réellement lue | Résultat calculé indépendamment |
| --- | --- | --- |
| Laser 10 W à plat | `plate.svg`, ouverture intérieure puis cadre | Un pouce vaut 25,4 mm. Après translation de 2 et 3 mm, le cadre va de X 2 à 27,4 et de Y 3 à 13 mm. |
| Laser 10 W rotatif | `quarter.dxf`, deux traits sur des calques distincts, unité DXF 4 | Sur un diamètre de 40 mm, une longueur de 10π mm représente 90°. Le premier trait passe de 315° à 405°, le second revient à 315° sur une autre ligne. |
| CNC 200 W à plat | `relief.json`, six niveaux de gris disposés en trois colonnes et deux rangées | Pas de 1 mm entre échantillons. À 153 sur 255, la fraction de profondeur vaut 0,4. Les deux opérations donnent donc −0,2 puis −0,4 mm au milieu et −0,5 puis −1 mm aux bords. |
| CNC 200 W rotatif | Même relief sur un brut de diamètre 40 mm, centré sur B 359° | Un décalage d’un millimètre vaut environ 2,86°. La coupe couvre 356,14° à 361,86°, le fond est à Z 19 mm et le retrait à Z 23 mm dans le repère de l’axe. |

Le test compare les coordonnées à la précision de l’export Marlin, au centième de millimètre ou de degré. L’écart admis pour la largeur calculée avant comparaison vaut moins d’un demi-pas, soit 0,005 mm. Les listes de points relus sont comparées exactement aux décimales de référence. Les tests de mutation multiplient les X émis par 25,4 ou inversent les B émis. Les échecs attendus sont respectivement `UNITS_MM` et `ANGLE_B_SIGN`. Un changement d’ordre et une commande inconnue possèdent leurs propres diagnostics.

## Chemin testé et limites

- Le laser passe par les lecteurs SVG ou DXF du dépôt puis par les mouvements locaux de `XToBToolPath`. Les coordonnées du SVG de test sont prises dans l’ordre du tracé. La conversion du repère visuel de l’éditeur reste hors de ce test. La CNC appelle `CncReliefToolPathGenerator.parseImageToToolPathObj` avec des pixels déjà décodés.
- Chaque combinaison passe ensuite par le véritable worker `generateGcode.js` et son générateur CNC ou laser. Seul le retour de message du worker est redirigé vers le test. Le fichier produit dans un dossier temporaire est relu avec `parseLubanGcodeHeader` et une nouvelle instance de `gcodeInterpreter`. La taille en octets, les champs de l’en-tête, les bornes, le sens de B, les états d’outil et la succession des opérations sont contrôlés séparément. La seconde génération doit être identique après remplacement de la seule ligne d’horodatage. Le nom temporaire aléatoire reste extérieur au contenu.
- Un flux série factice fournit les trames au parseur Marlin. Le détecteur de protocoles reçoit des doubles TCP et UDP pour le succès, le refus, l’expiration et une réponse tardive. Les réponses de calibration HTTP et SACP, l’image absente et le nom de fichier synthétique passent par les fonctions caméra du serveur. Aucun périphérique, serveur ou appareil photo réel n’intervient.
- Le corpus ne vise ni le lancement de Lunar, ni le chargement d’un projet graphique complet, ni les calculs généraux d’arcs, ni la prévision des collisions. Le lecteur de test limite volontairement les instructions admises aux cas du corpus. Les contrôles plus larges sont prévus dans les lots 02 et 08. La [validation physique](validation-machine.md) reste indépendante.

## Relevé de départ

Référence logicielle de Luban NG au commit `7e24226`, issue de Luban Next 4.17.11, sous Linux x64 avec Node 20.19.6 et npm 9.9.4. Les décomptes de Tape correspondent aux assertions et aux interruptions de tests.

| Contrôle | Constat |
| --- | --- |
| `npm run build:platform` | Compilation de la plateforme réussie. |
| `npm test` avant construction native | 76 assertions réussies, 41 interruptions après l’erreur de chargement des polices. |
| `npm test` après reconstruction native sur la base | 76 assertions réussies, 59 interruptions après la lecture d’un fichier Gerber absent. |
| `npm run lint` | Aucune erreur. ESLint a signalé 311 avertissements et Stylint 331. |
| Première exécution de `npm run build` sur la base | Serveur compilé, puis interruption du processus avec le code 137 avant la fin de la construction de l’application. |
| Corpus 00B seul ajouté à une archive temporaire du code initial | 60 assertions réussies sur 60. |
| Corpus 00B et tests Gerber et Marlin corrigés | Deux exécutions réussies de 97 assertions chacune. Les deux journaux TAP sont identiques octet par octet. |

La première exécution de `npm test` intégrée au contrôle complet après correction des tests Gerber et Marlin a découvert les sept scénarios 00B. Les 653 assertions de cette exécution de la suite ont réussi. Ce décompte inclut les autres tests présents à ce stade de la branche. Sur la révision `9dcd131`, les 700 assertions passent, dont 12 sur la relecture des définitions d’impression et 35 dans les tests de l’identité NG.

## Registre des écarts

| Référence | Reproduction minimale et observation | Décision |
| --- | --- | --- |
| 00B-01 · Environnement | Charger `font-scanner` depuis Node sans binaire natif adapté provoque `There is no built binary for font-manager`. | Reconstituer l’environnement de la bonne ABI selon 00A. Les interruptions suivantes de Tape partagent cette cause. |
| 00B-02 · Gerber | Sur la base, `test/gerberIsolation.js` lit `flatcam/tests/gerber_files/simple1.gbr`, absent du dépôt et des trois sous-modules. | Remplacer cette dépendance par `pads.gbr`. Conserver les assertions et exiger deux pastilles reliées, une largeur de 22 mm et une hauteur de 18 mm, marges de 5 mm comprises de chaque côté. |
| 00B-03 · Marlin | Une trame XYZ sans B produit déjà `isFourAxis: false`. L’ancienne comparaison omettait ce champ et échouait dès que la suite atteignait ce cas. | Conserver la comparaison complète et couvrir successivement B absent, nul, négatif puis absent dans les événements reçus. |
| 00B-04 · Borne verticale à vérifier dans 02B | Le cas `cnc-rotary` émet un minimum de Z 19 mm. L’en-tête annonce 0 mm car la borne de départ de `ToolPath` inclut zéro. | Écart ouvert. Vérifier séparément la référence historique de l’en-tête et le minimum des positions écrites. Ne pas déduire la profondeur de la seule métadonnée. |
| 00B-05 · Unité de B à vérifier dans 02A | Les clés historiques `min_b(mm)` et `max_b(mm)` contiennent les angles en degrés. Le cas `laser-rotary` permet de reproduire cet écart. | Préserver le format pour la compatibilité des lecteurs. Comparer les angles en degrés et conserver les tours entiers. |
| 00B-06 · Construction de production | Première tentative de `npm run build` sur la base avec les dépendances préparées. Le journal se termine par `Killed` après compilation du serveur et copie des ressources. | La cause du signal ne ressort pas du journal. Le second essai Linux avec `taskset -c 0,1 npm run build` sur la même base a réussi en 6,17 minutes de tâche Gulp, code 0, avec trois avertissements Webpack. Les numéros de processeurs sont propres à ce poste. |
| 00B-07 · Définitions A150 | Dans `test/testActiveFinalDef.js`, deux appels obsolètes à `loadDefinition` provoquaient deux erreurs `ENOENT`. Le parcours de clés vides réussissait sans assertion. | Charger les définitions amont `printing/active` et `printing/a150_single/quality.fast_print`, vérifier les héritages et les valeurs communes. Simuler en mémoire la composition de `active_final` pour contrôler sa sérialisation et sa relecture côté serveur, sans lancer le trancheur. |

## Mise à jour des références · protocole v1

1. Rejouer la version précédente et conserver la révision, le système, les versions de Node et du moteur, le nom du cas et le premier écart constaté.
2. Calculer indépendamment la nouvelle valeur à partir de la géométrie et du repère. Justifier toute modification de précision, d’ordre ou d’unité. Garder un défaut hérité dans le registre tant qu’il reste reproductible.
3. Modifier seulement les données concernées et leur test. Pour une évolution de format ou de convention, incrémenter la version de ce protocole et documenter la migration. Ne jamais recopier automatiquement le fichier généré comme résultat attendu.
4. Rejouer les deux passages, les mutations, puis la suite complète et le lint. Consigner ce qui a réellement été exécuté. Conserver les références textuelles, retirer les sorties de fabrication temporaires et faire relire les écarts.
