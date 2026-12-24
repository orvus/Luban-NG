# Validation de la Snapmaker 2.0

**État initial** — Aucun essai physique n’est attesté par ce document. Cette grille précise les informations à recueillir et les vérifications reproductibles hors ligne. Elle ne contient aucune procédure de démarrage.

## Séparer les résultats

| Statut | Preuve nécessaire | Portée |
| --- | --- | --- |
| À confirmer | Donnée absente, périmée ou contradictoire | Conserver l’incertitude visible. |
| Testé hors ligne | Cas reproductible, versions et résultat logiciel | Concerne le calcul, la simulation ou le transport factice. |
| Vérifié sur machine | Observation datée et attribuée à un opérateur, configuration complète et mesure comparée au critère | Limité au cas effectivement observé. |
| En échec | Attendu, constat, différence et référence de l’anomalie | Suspendre la conclusion favorable pour ce cas. |
| Non applicable | Justification liée à la fonction ou au montage | Exclure ce cas du décompte des succès. |

Conserver deux colonnes de résultat indépendantes pour le logiciel et le matériel. Une réussite hors ligne laisse la colonne matérielle à confirmer. Un test de connexion ne valide ni la précision ni l’usinage.

## Identifier le montage

Renseigner la variante exacte de la famille A350 si elle est connue, la révision du logiciel, la version du firmware, le canal identifié, la tête, le plateau, le brut et son serrage. Pour les renforts, le système Quick Swap, le câble associé à la tête et le module rotatif, distinguer présence, absence et information inconnue. Préciser si chaque valeur est mesurée, déclarée ou rapportée par la machine.

Les limites dépendent du montage. Contrôler leur provenance dans la documentation applicable et dans les données du profil. Ne pas déduire une course CNC du volume d’impression ni transposer un retrait d’accessoire d’une tête à l’autre.

## Cas de référence

Les valeurs ci-dessous servent aux tests de géométrie sur données fictives. Elles ne constituent pas des paramètres de fabrication.

| Cas | Vérification hors ligne attendue | Constat distinct à consigner par l’opérateur |
| --- | --- | --- |
| Profil A350 et accessoires | Comparer chaque combinaison documentée de kits à la zone attendue. Une cote manquante produit un diagnostic incomplet. | Variante, montage réel et provenance de chaque cote connue. |
| CNC 200 W à plat | Comparer le fond et les parois d’une poche avant et après finition. Détecter un écrou qui touche une bride entre deux extrémités dégagées. | Fraise, sortie, porte-outil, références XY et Z, position des brides et mesure disponible. |
| Laser 10 W à plat | Vérifier une image calibrée sur un point indépendant. Deux traits superposés donnent deux passages. Une liaison sans émission ne modifie pas la carte. | Étalonnage associé à la tête, référence de mise au point, matière et erreur mesurée du positionnement. |
| CNC 200 W en rotatif | Simuler un mors passant près du porte-outil au milieu d’un demi-tour. Séparer les fichiers de deux fraises et invalider l’étape après perte du zéro B. | Position d’axe, mors, contre-pointe, référence de hauteur, origine B et méthode de recalage réellement vérifiée. |
| Laser 10 W en rotatif | Vérifier un motif franchissant le raccord de 359° à 1° dans le sens positif. Conserver un parcours de deux tours distinct d’un trajet nul. | Diamètre mesuré, sens, repère de départ et erreur de fermeture relevée le cas échéant. |
| Projet hybride | Déplacer un point témoin dans les relevés simulés et vérifier le refus de l’alignement. Comparer les fichiers et leurs repères à l’ordre du manifeste. | Fixation, repères communs, référence verticale propre à chaque tête et écart indépendant par rapport à la tolérance. |

## Vérifier les interruptions sans matériel

Utiliser des liaisons factices pour simuler une réponse périmée, une tête remplacée, une perte de connexion, un transfert partiel et le retour d’une ancienne session. Vérifier qu’aucun événement ne provoque une reprise automatique. Modifier ensuite le fichier tout en conservant son nom et vérifier que le rapport précédent devient inutilisable pour l’envoi.

Après une interruption, la dernière ligne transmise ne décrit pas nécessairement l’état réel de la matière. Conserver les informations déjà enregistrées, marquer la reprise comme non vérifiée et laisser à l’opérateur le constat du montage et des repères.

## Trace à conserver pour chaque observation

| Champ | Valeur à renseigner |
| --- | --- |
| Identification | Date, auteur du constat, fiche, révision, cas de référence et étape |
| Configuration | Variante, firmware, tête, accessoires, canal, profil et révision du montage |
| Données | Référence du fichier exact, dessin source, dimensions, unités et origine |
| Critère fixé avant comparaison | Valeur attendue, tolérance, instrument ou méthode et résolution |
| Résultat logiciel | Statut, valeur observée, écart et lien vers la preuve |
| Résultat opérateur | Statut distinct, mesure disponible et limites de l’observation |
| Suite | Anomalie éventuelle, éléments inconnus et conditions qui imposent de refaire la vérification |

Ne jamais inclure d’identifiant réseau privé ni de secret de connexion dans les preuves publiées. Un changement de tête, de firmware, de repère ou de fixation impose de réévaluer les observations concernées.

## Références à confronter à la version installée

- [Configuration de Luban pour Snapmaker 2.0 et Artisan](https://wiki.snapmaker.com/en/Snapmaker_Luban/manual/luban_qsg_for_3in1)
- [Compatibilité du kit de renforts](https://support.snapmaker.com/hc/en-us/articles/20786910972311-FAQ-for-Bracing-Kit-for-Snapmaker-2-0-Linear-Modules)
- [Préparation du projet CNC rotatif](https://support.snapmaker.com/hc/en-us/articles/4417305687703-4-Generate-the-G-code-File)
- [Historique des firmwares Snapmaker 2.0](https://forum.snapmaker.com/t/snapmaker-2-0-firmware-updates-and-downloads/5443?page=2)

La FAQ des renforts signale des réserves historiques sur le réglage de l’outil en CNC rotative. Les notes de la version 1.21.0 mentionnent un changement possible d’origine lors de la répétition en rotatif. Vérifier la révision concernée avant de généraliser une observation. Ne jamais déduire une prise en charge actuelle du seul nom de la tête.
