# Recette 03B · Opérations CNC et laser

Depuis la révision `ebe710a` de 03A, les calques règlent la superposition du dessin. La liste de parcours donnait déjà accès au nom, à l’édition des réglages, à l’œil et au tri. Elle propose maintenant une copie indépendante, des étapes requises et un contrôle avant génération. L’ordre des lignes numérotées indique l’ordre de fabrication. Les étapes inactives restent à leur place dans le projet.

## Utilisation

1. Dans le dessin, sélectionner le contenu du calque voulu. Créer un parcours dans l’atelier CNC ou laser. La sélection est **figée à la création**. Déplacer un objet dans un autre calque conserve ce lien. Ajouter un autre objet au calque ne l’inclut pas dans le parcours.
2. Sélectionner la ligne d’ébauche et choisir **Dupliquer**. La copie apparaît juste après l’original. Ouvrir ses paramètres par double-clic ou avec **Modifier**. La renommer « Finition », changer la profondeur et enregistrer. L’original doit conserver ses réglages.
3. Placer le focus sur la ligne avec Tab. Entrée ou Espace la sélectionne. Alt + ↑ et Alt + ↓ la déplacent d’un rang. Les commandes de tri existantes restent disponibles. Annuler puis rétablir pour vérifier l’ordre.
4. Dans **Étapes requises** de Finition, cocher Ébauche. Si Finition précède Ébauche, un message demande de remettre Ébauche en premier. Rétablir l’ordre puis décocher **Active** sur Ébauche. Le message indique l’étape requise inactive et la génération est bloquée. Réactiver Ébauche ou retirer la dépendance après vérification.
5. Supprimer une étape requise, puis annuler. Le lien doit être signalé puis restauré. Si un objet a disparu, **Délier les objets supprimés** permet de conserver les autres références. Une opération vide reste bloquée tant qu’elle est active. Un parcours dont tous les objets sont masqués pour l’usinage est ignoré et ne peut pas servir de prérequis.

## Données et calculs

Chaque entrée de `toolpaths` conserve son `id`, son nom, son type, ses réglages, son état `visible` et les identifiants `modelIDs`. Sa position dans le tableau détermine son rang. Le champ facultatif `dependsOn` contient des identifiants d’opérations. Les anciennes entrées sans cette propriété n’ont aucun prérequis. Les anciens fichiers sans `modelIDs` utilisent `visibleModelIDs` et conservent la correction des liens des anciens tests de matériaux à l’import. Un prérequis illisible reste signalé jusqu’à sa suppression explicite.

Une modification de géométrie, de paramètres ou d’activation efface les fichiers et les tracés concernés ainsi que ceux des étapes qui en dépendent, y compris indirectement. Un simple tri conserve les parcours valides et demande un nouvel assemblage du G-code. Chaque requête de calcul reçoit un identifiant temporaire distinct de celui de l’opération. Un résultat tardif ne peut donc pas réactiver une ancienne version. L’historique conserve les réglages et l’ordre, sans restaurer les fichiers de calcul.

## Contrôles sous Linux

Exécution avec Node 20.19.6 et les dépendances du dépôt.

```sh
node_modules/.bin/tape -r @babel/register test/operationPlan.js test/drawingLayers.js
node_modules/.bin/stylint src/app/ui/widgets/CncLaserList/styles.styl
python -B tools/backlog.py check
```

Les 124 assertions ciblées ont réussi, dont 50 pour 03B et 74 pour 03A. ESLint sur les fichiers concernés a signalé 13 avertissements et Stylint deux, tous sur le code existant, sans erreur.

| Critère | Observation | Preuve |
| --- | --- | --- |
| Deux opérations sur le même contour | La copie a un nouvel identifiant et garde la référence `edge`. La profondeur passe de 2 à 0,4 mm uniquement dans la copie. Le paramètre imbriqué de l’outil d’origine reste inchangé. Le tri puis l’annulation de la suppression restaurent le rang attendu. | `test/operationPlan.js`, scénario de duplication et d’historique |
| Ordre et activation | Les exports locaux A350 10 W et 200 W contiennent les déplacements de coupe à X = 8 mm puis X = 5 mm. Aucun déplacement à X = 13 mm ne provient du fichier de l’étape désactivée, bien qu’il existe encore sur disque. Un prérequis inactif, supprimé ou placé après l’étape dépendante bloque la génération. | Deux scénarios de génération réelle et un scénario de dépendances dans `test/operationPlan.js`, capture de l’alerte ci-dessous |
| Projet historique et référence invalide | L’aller-retour JSON préserve les dimensions de 10 × 5 mm et la transformation à X = 1 mm, Y = 0 mm. L’entrée source reste identique. Un identifiant supprimé déclenche `deleted` et un prérequis nul déclenche `missing`. | Scénario de migration, modèle synthétique et sérialisation des données du projet |
| Calcul périmé | Sur quatre parcours, modifier le premier efface son fichier et ceux de ses deux dépendants. Le quatrième conserve `d.json`. Les réponses précédant un déplacement ou une désactivation sont rejetées. | Scénario de révision des calculs |

Les fichiers locaux utilisent les commandes synthétiques de `XToBToolPath` et le générateur du dépôt, avec origine en bas à gauche et un espace de test de 40 × 20 mm. Les calculs de trajectoire du moteur externe et le rendu 3D ne font pas partie de cette preuve.

### Contrôle de l’interface

Les captures ont été faites dans Electron sous Linux, à 300 px de largeur et au même zoom. La liste réelle `ToolPathListBox` reçoit trois opérations synthétiques. Le stockage Redux, les icônes et les composants extérieurs à la liste sont simulés. Le contrôle vérifie la présence de l’alerte, l’absence de débordement horizontal et les actions demandées par Alt + ↑, **Dupliquer** et la case de prérequis.

| CNC avant | CNC après | Laser après |
| --- | --- | --- |
| ![Liste historique de trois parcours](media/operations/before-cnc-fr.png) | ![Finition requiert une ébauche inactive en CNC](media/operations/after-cnc-fr.png) | ![Alerte de prérequis dans la liste laser](media/operations/after-laser-fr.png) |

[Vue CNC en anglais](media/operations/after-cnc-en.png)

## Limites de la revue

Les essais couvrent les classes d’opération, l’historique, les données du projet en mémoire et les exports locaux. Il reste à vérifier dans l’application complète le cycle d’enregistrement et de réouverture d’une archive, la fermeture sans sauvegarde du dialogue de réglages et le rendu des parcours sur une scène réelle. Aucun envoi à une machine. Les dégagements de l’outil, la matière restante, la compensation de coupe, le changement de fraise et le comportement physique du module rotatif restent à confirmer séparément.

## Contrôle global et transport des données

La commande `bash scripts/verify.sh full` valide les 39 tests Python, la compilation de la plateforme et les 824 assertions Tape de la branche finale. ESLint et Stylint terminent sans erreur.

Lors d’un passage complémentaire des 50 assertions de 03B, les données de calques, opérations et dépendances ont été écrites dans `config.json`, archivées avec `zipFolder` puis extraites avec `unzipFile` du serveur. Le contrôle a relu les deux configurations extraites avant assemblage local du G-code CNC et laser. Les deux exports ont conservé l’ordre prévu et omis l’opération désactivée. Ce scénario vérifie le transport des données en archive de test. L’ouverture interactive d’un projet complet reste distincte.
