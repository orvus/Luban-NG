# 01B · Courses machine et surface de travail de la famille A350

## Lecture dans l’atelier

Choisir le laser 10 W ou la CNC 200 W, puis appliquer un [profil 01A](validation-01a.md). Ouvrir **Surface utile à plat** ou **Développé hors serrage** pour lire les bornes du catalogue en millimètres. Un point d’interrogation indique une cote absente ou inutilisable. **À confirmer** maintient une réserve sur le montage même lorsqu’une dimension est publiée.

Le même calcul alimente le réglage du brut, les onglets Modifier et Traiter, le contrôle du fichier généré avant export et le rappel au cadrage. Les avertissements ne commandent aucun mouvement. Ils ne valident ni la position réelle du zéro ni le dégagement de la tête.

## Écarts entre les branches étudiées

Base NG [6c4e1f9](https://github.com/orvus/Luban-NG/commit/6c4e1f9e94d6db14060511f33cc5cf7f91cd5f60), catalogue de [01A](../src/app/machines/a350-profile.ts) à la révision `7e242269`.

- [Luban Next, b172d50](https://github.com/JPaulMora/Luban-Next/commit/b172d5084c7512eb8f4c8dc26f8a86605fbe01f4) cumule les translations du laser sur un rectangle nominal. Le témoin logiciel de 350 mm donne 335 mm avec Quick Swap puis 323 mm avec les deux kits.
- Les modifications [laser 55c65e2](https://github.com/rmcc/Luban/commit/55c65e2fa1c8f18e439ae1e32d5b8514da0163fe) et [CNC f36c593](https://github.com/rmcc/Luban/commit/f36c5934e692dc4dc59c112a9f81a1d0eba20fdd) de rmcc/Luban réaffectent un décalage à chaque passage. Le dernier kit fait varier Y entre 338 et 335 mm selon l’ordre. Le recalage direct du brut peut aussi masquer le dépassement. Aucun de ces correctifs n’a été importé.
- NG garde le calcul historique pour les autres configurations laser. La [nouvelle fonction](../src/app/machines/a350-reach.ts) traite séparément les courses, la surface du plateau et le développé. En CNC, le réglage automatique de 400 × 400 mm du bloc de verrouillage est désormais réservé à l’Artisan à plat.

## Table de contrôle en millimètres

Les minima laser du catalogue valent zéro après correction. Les maxima ci-dessous sont des estimations logicielles. La colonne CNC 200 W concerne les trois axes, dont les bornes machine restent absentes dans [la définition A350](../src/app/machines/snapmaker-a350.ts). Les surfaces sont déjà corrigées dans les fiches du fabricant.

| Kits déclarés | Laser 10 W, maximum XYZ estimé | Laser, plateau XY | CNC 200 W, bornes XYZ | CNC 200 W, plateau XY |
| --- | --- | --- | --- | --- |
| Aucun | 345, 357, 334 | 320 × 350 | Inconnues | À confirmer |
| Quick Swap | 345, 342, 319 | 320 × 335, référence laser générale | Inconnues | À confirmer |
| Renforts | 345, 345, 328 | 315 × 338 | Inconnues | 320 × 325 |
| Les deux | 345, 330, 313 | À confirmer | Inconnues | À confirmer |

Sources Snapmaker consultées le 25 décembre 2026 pour les variantes A350, A350T et F350.

- [Fiche du laser 10 W](https://www.snapmaker.com/en/snapmaker-10w-laser-module/specs) pour le plateau d’origine.
- [Fiche du Quick Swap](https://eu.snapmaker.com/fr/collections/snapmaker-2-0/products/snapmaker-2-0-quick-swap-kit) pour la valeur laser de la famille. La fiche ne précise pas la puissance. La ligne CNC générique ne permet pas de renseigner la tête de 200 W.
- [Fiche des renforts](https://eu.snapmaker.com/collections/3d-printing-accessories-materials/products/bracing-kit-for-snapmaker-2-0-linear-modules) pour les deux têtes avec renforts. [Ensemble CNC 200 W](https://shop.snapmaker.com/products/snapmaker-200w-cnc-module-bundle) pour le recoupement des dimensions CNC. Aucune extrapolation à la combinaison avec le Quick Swap.
- [Bruts rotatifs](https://wiki.snapmaker.com/en/general/manual/material_requirements_of_rotary_module) pour la distinction entre la longueur du brut et la zone disponible selon le montage.

Chaque kit déclaré présent translate une seule fois les deux extrémités de chaque axe. Le catalogue donne ΔXYZ de (0, −15, −15) pour Quick Swap et (0, −12, −6) pour les renforts. Le minimum est borné à zéro après addition. Un profil absent, périmé, incompatible ou contredit par un module activé écarte les corrections. Une variante ou un plateau non identifié empêche d’attribuer une surface à plat. La taille d’impression reste une borne de saisie historique pour les champs sans donnée propre. Elle ne confirme aucune course CNC.

En rotatif, X vaut π multiplié par le diamètre et Y vaut la longueur moins le serrage déclaré dans le projet. Un cylindre de 30 mm sur 90 mm avec 20 mm de serrage donne 94,25 × 70 mm à l’affichage. La bande exclue reste en haut du dessin, comme dans `Workpiece2d`. Un serrage indéterminé ou couvrant le brut laisse la surface inconnue. Aucune longueur de travail maximale ni course Z ne se déduit de ces dimensions.

## Recette hors machine

Depuis la racine, avec Node 20.19.6 et npm 9.9.4 sous Linux, après préparation de la plateforme.

```bash
./node_modules/.bin/tape -r @babel/register test/a350Reach.js test/rectangleWorkSize.js
./node_modules/.bin/tsc --noEmit --target es2019 --skipLibCheck --esModuleInterop --module commonjs src/app/machines/a350-reach.ts
```

La série ciblée combinée avec [01E](validation-01e.md) passe ses 140 assertions. Le contrôle TypeScript du module de calcul passe. Les tests comparent les huit montages à la table ci-dessus, doublent les identifiants, décalent une borne basse, laissent Z inconnu et différencient la limite exacte du dépassement de 0,1 mm. Deux opérations liées au même objet sont signalées sans mutation du dessin, y compris après rotation de 90°.

Le banc Electron isolé rend le panneau partagé, les onglets et les traductions de l’application. Les widgets périphériques, le stockage et les actions Redux sont simulés. Le profil de démonstration **Atelier A** déclare les renforts seuls, avec un brut de 320 × 350 mm. Le contour s’étend jusqu’à X 317 et Y 340. Le panneau de 350 px conserve son cadrage, le zoom et la sélection.

| Avant | Après |
| --- | --- |
| ![CNC avant modification](media/courses/01B-avant-cnc-flat.png) | ![CNC avec dépassement en Y](media/courses/01B-apres-cnc-flat.png) |
| ![Laser avant modification](media/courses/01B-avant-laser-flat.png) | ![Laser avec dépassement en X et Y](media/courses/01B-apres-laser-flat.png) |

![Développé et bande de serrage en rotatif](media/courses/01B-apres-laser-rotary.png)

Vérifications effectuées en français et anglais dans des fenêtres de 540 et 640 px, ouverture du détail au clavier, fermeture du profil avec Échap puis réouverture sans perte du nom.

## Limites de la vérification

Le contrôle compare les enveloppes des objets visibles à la surface réduite autour de l’origine choisie. Une surface inconnue appelle une nouvelle vérification de toutes les opérations visibles. Le contrôle à plat du fichier compare son étendue XY au plateau. Au cadrage, le profil est celui du projet et le fichier chargé peut provenir d’un autre montage. Le calcul ne traite pas la position des brides, les mouvements hors coupe, la géométrie du porte-outil ni le passage des mors. Les dialogues complets du brut, le cadrage connecté, Windows et les cotes physiques restent à vérifier.
