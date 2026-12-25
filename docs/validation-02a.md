# Lecture hors ligne du G-code final

`node scripts/trace-gcode.cjs fichier.nc` écrit un objet JSON par ligne source sur la sortie standard. Ajouter `--mm` seulement si la provenance établit que le fichier est en mm dès le départ. Le code de sortie vaut 0 si le lecteur a pu interpréter les lignes, 2 si une portion est indéterminée et 1 pour une erreur de lecture. Le résultat ne valide ni la machine ni l’usinage.

## Utilisation par les contrôles

Dans `src/shared/lib/gcodeTrace.ts`, utiliser `readGcode(source, options)` pour un petit fichier ou itérer sur `readGcodeStream(chunks, options)` pour un flux UTF-8. Pour un flux piloté par l’appelant, créer un `GcodeTrace` par fichier, concaténer les événements de chaque `write` et du dernier `end()`. La propriété `firstIndeterminate` donne la première ligne incertaine, comptée à partir de 1. Les numéros N du fichier sont conservés séparément. Pas de connexion, d’envoi ou de correction du fichier.

Les états avant et après conservent les positions de travail XYZ en mm et B en degrés sans réduction modulo 360. L’unité et le mode de déplacement initiaux sont inconnus par défaut. Le plan de départ est G17 et les centres sont relatifs. Les options permettent de fournir des positions de départ documentées. Un axe inconnu reste à `null`. Une destination absolue connue ne suffit pas à reconstituer le trajet d’approche. Les décalages G92 sont locaux au repère. On ne déduit aucune position machine d’un changement de repère.

Les arcs portent les extrema dans leur plan, le rayon et le balayage signé en radians. Les points arrondis en IJK tolèrent un écart radial de 0,01 mm. Les pauses G4 utilisent P en millisecondes ou S en secondes. Une syntaxe invalide, une commande non couverte ou ambiguë produit un diagnostic. Ne pas relier deux segments séparés par un état inconnu. Traiter séparément les permissions retournées par `options.capability` pour chaque commande. Leur valeur par défaut est inconnue, même pour les commandes comprises.

## Reproduction

`node_modules/.bin/tape -r @babel/register test/gcodeTrace.js test/ngReferences.js` couvre le découpage arbitraire, les octets UTF-8, les fins de ligne et de fichier, les modes, les arcs dans les trois plans, le rotatif, les entrées invalides et le corpus 00B. Les anciens consommateurs du lecteur continuent de fonctionner indépendamment de cette API.

## Vérification de la branche

Base 6c4e1f9, Linux x64, Node 20.19.6. La commande `bash scripts/verify.sh full` a validé 39 tests Python et 885 assertions Tape. ESLint et Stylint ne signalent aucune erreur. Le fichier de contrôle `G21 G90`, `G1 X1 Y2`, `G1 X2 Y3` lu par le script produit trois événements et le code 2. La ligne 2 ne permet pas de borner l’approche car le point de départ est inconnu. L’analyse suivante repart d’un nouvel état. Aucun essai Windows ni sur machine.
