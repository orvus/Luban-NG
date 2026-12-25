# Recette 03A · Calques CNC et laser

Dans **Liste d’objets → Calques**, les lignes vont du fond au premier plan. Les flèches changent la superposition sur le dessin. L’ordre de la liste d’objets continue de déterminer l’ordre des modèles au sein d’un parcours laser.

| Commande | Effet sur le dessin | Effet sur les parcours |
| --- | --- | --- |
| Œil du calque | Affiche ou masque le calque | Aucun |
| Isoler puis Rétablir | Affiche uniquement ce calque puis retrouve les yeux précédents | Aucun |
| Verrou du calque | Retire les poignées de transformation et protège la sélection | Aucun |
| Œil de l’objet | Masque ou réaffiche cet objet | Comme dans les anciens fichiers, un objet masqué par son propre œil est exclu. Le réafficher conserve l’état actif ou inactif de ses parcours. |
| Usinage | Liste chaque objet des parcours actifs une fois | Lecture seule. L’avertissement orange nomme les objets masqués à l’écran qui restent à usiner. |

## Manipulation à reproduire

1. Dans l’éditeur laser puis dans l’éditeur CNC, préparer les quatre objets de démonstration `Texte.svg`, `Logo.svg`, `Trous.svg`, `Contour.svg`. Associer les deux premiers à un parcours actif et les deux derniers à un autre.
2. Renommer le calque de base **Gravure**. Créer **Perçage** et **Contour**. Modifier les couleurs avec les carrés. Vérifier la validation du nom par Entrée, le retour au nom précédent par Échap et le refus d’un nom vide.
3. Sélectionner deux objets et utiliser **Déplacer ici**. Annuler puis rétablir en une commande. Affecter finalement les deux premiers à Gravure, le troisième à Perçage et le dernier à Contour.
4. Depuis la liste, choisir **Sélectionner** sur Gravure. Depuis le dessin, sélectionner un seul objet et choisir **Sélectionner le contenu du calque** dans son menu contextuel. Les objets exclus ou verrouillés individuellement restent hors de cette sélection groupée.
5. Verrouiller Gravure et contrôler le clic, la sélection rectangulaire, Tout sélectionner et les touches de déplacement. Déverrouiller, puis isoler Gravure. Les deux autres objets disparaissent du dessin mais restent dans **Usinage**. Fermer l’œil de Trous dans la liste d’objets et vérifier sa disparition du récapitulatif. Annuler.
6. Inverser les deux derniers calques. Sauvegarder une copie et la rouvrir. Comparer les identifiants, les affectations, les couleurs, la superposition, les positions en millimètres et l’ordre des objets transmis aux parcours. Rétablir la vue générale.
7. Verrouiller un objet de Gravure. Vérifier que le clic simple, Maj + clic et la sélection du calque l’ignorent. Le déplacement dans un autre calque et la modification des coordonnées doivent rester impossibles pour cet objet.
8. Après génération locale, fermer l’œil d’un objet. Vérifier que **Fichier → Exporter le G-code** est indisponible jusqu’à une nouvelle génération. Refaire la vérification après Annuler puis Rétablir, en régénérant avant chaque action.
9. Ouvrir un projet avec un STL long à importer. Pendant l’ouverture, les commandes de calques doivent rester indisponibles. Après chargement, vérifier les calques et les parcours du fichier. Vérifier que la fin d’une ouverture en erreur libère aussi ces commandes.

## Contrôles effectués hors machine

```bash
./node_modules/.bin/tape -r @babel/register test/drawingLayers.js test/objectOrder.js
```

Les 93 assertions ciblées ont réussi, dont 74 sur les calques et leurs interactions et 19 sur l’ordre des objets. ESLint sur les fichiers concernés et Stylint sur la feuille de style ont signalé zéro erreur, avec respectivement neuf et deux avertissements sur le code existant.

- Le test de géométrie utilise quatre objets de 10 × 5 mm. Le premier est à X = −1 mm et Y = 0 mm, avec les facteurs d’échelle −1 et 0,5. Les valeurs sont comparées à l’identique, y compris les décalages Z d’affichage. Il contrôle aussi l’ordre des éléments SVG et les données de travail fournies par `ToolPath`.
- Les essais CNC et laser restaurent un dessin sans calques avec un objet exclu, un autre verrouillé et un parcours inactif. Les objets `text` et `holes` restent les seuls inclus avant et après l’aller-retour JSON. L’exclusion explicite de `holes` puis son annulation laissent `logo` exclu et le parcours de `edge` inactif.
- La fermeture de l’œil d’un objet, son annulation et son rétablissement effacent chacun la référence au fichier exportable. Le test vérifie que le résultat tardif d’une génération invalidée est écarté et que la génération suivante reste utilisable.
- Une promesse contrôlée simule l’attente du STL. Le verrou couvre la restauration des calques et des parcours et refuse une seconde ouverture simultanée. Une sortie anticipée ou une erreur le libère. Un autre scénario vérifie le verrou individuel dans une plage de sélection et dans une affectation multiple.
- Les tests utilisent les classes réelles d’historique, d’opérations et de parcours avec des objets et un conteneur SVG en mémoire. Le champ facultatif `drawingLayers` version 1 référence les `modelID`. En l’absence de ce champ, les objets rejoignent le calque de base. Les références orphelines, les identifiants de calque en double et une isolation inconnue sont ignorés sans altérer la source.
- Les captures Linux ont été obtenues avant les corrections de revue, sous Electron dans une fenêtre de 300 px de large, au même zoom, sur le composant partagé `ObjectListBox` avec quatre objets synthétiques, des parcours en mémoire et des actions Redux simulées. La saisie a été vérifiée par Entrée puis par Échap, y compris le refus d’un nom vide. Le contrôle a porté sur les trois lignes, le verrouillage, la sélection, le récapitulatif de quatre objets et l’alerte pour deux objets. Le composant a été contrôlé en français dans les deux ateliers et en anglais en CNC.
- Sur quatre rectangles SVG créés dans le même rendu Electron, les styles calculés donnent deux objets visibles et deux masqués. Le verrouillage désactive le pointage. Le déplacement d’un calque dans la pile produit l’ordre SVG attendu après restauration JSON.

| Laser avant | Laser après isolation | CNC, objets à usiner |
| --- | --- | --- |
| ![Liste historique de quatre objets](media/calques/03A-avant-laser-fr.png) | ![Trois calques et deux objets masqués à usiner](media/calques/03A-apres-laser-fr.png) | ![Les quatre objets des parcours actifs](media/calques/03A-usinage-cnc-fr.png) |

**Limites.** La recette complète dans les fenêtres de l’application, les menus contextuel et d’export, la réouverture d’une archive sur disque et Windows restent à vérifier. Les comparaisons portent sur les entrées de parcours. Aucun fichier de fabrication n’a été envoyé et aucun réglage physique, dégagement de fraise, passage laser ni mouvement rotatif n’est validé par ces tests.

## Contrôle complet de la branche

Sur [fd72f55](https://github.com/orvus/Luban-NG/commit/fd72f55a132de798d6ac42a255ffc1afa3832c14), `bash scripts/verify.sh full` a réussi sous Linux avec Node 20.19.6 et npm 9.9.4. Les 39 tests Python et les 774 assertions Tape passent, dont 74 nouvelles assertions. ESLint a signalé 310 avertissements et Stylint 331, sans erreur. `npm run build` a produit l’application avec trois avertissements Webpack sur la taille des fichiers et les performances. Aucun paquet installé ni essai sur machine pour cette branche.

Avant validation, générer un fichier dans une simulation hors machine, puis exclure un objet, annuler et rétablir. Vérifier après chaque manipulation que le menu Fichier ne propose jamais l’ancien résultat. Réessayer pendant la génération et attendre le retour tardif. Tester également une ouverture de STL lente pour confirmer que les calques restent protégés jusqu’à la restauration des parcours.
