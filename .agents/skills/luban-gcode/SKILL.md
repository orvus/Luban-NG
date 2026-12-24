---
name: luban-gcode
description: Contrôler hors machine une modification de génération, de lecture ou de simulation du G-code CNC, laser ou rotatif de Luban NG sur Snapmaker 2.0.
---

# Contrôler le fichier de sortie

Travailler sur des données synthétiques, sans connexion, transfert ni lancement sur une machine. Lire `ARCHITECTURE.md` et la fiche. Conserver profil, outil, dimensions, unités et origine avec le cas.

1. Générer localement un petit fichier avant puis après modification. Partir d’un rectangle coté avec un trou pour le laser, d’une poche à deux profondeurs pour la CNC ou d’un motif traversant le raccord du cylindre pour le rotatif.
2. Relire les octets de chaque fichier final avec un état neuf. Utiliser le lecteur de 02A lorsqu’il est disponible. Pour la base initiale, examiner `src/shared/lib/gcodeParser.js` et `src/shared/lib/gcodeInterpreter.js`. Vérifier séparément l’en-tête via `src/server/lib/parseGcodeHeader.js`. Reconstituer unités, modes absolu et relatif, origines, axes, avances et état de l’outil. Propager les états inconnus jusqu’à leur rétablissement explicite.
3. Comparer les positions et états à des valeurs attendues calculées à la main. Contrôler les extrêmes, les dégagements, les attaches et l’ordre des opérations. Tester aussi une entrée invalide et l’annulation de la génération.

## Scénarios par procédé

- **CNC 200 W** — Comparer profondeur finale, passes, retraits et arrêt de broche. Vérifier que l’export de 07A produit trois étapes autonomes pour une suite de fraises A, B, A. Sur Snapmaker 2.0, `M600` seul ne prouve aucune pause CNC.
- **Laser 10 W** — Vérifier l’absence d’émission sur les trajets à vide, les interruptions des attaches, la gravure et les évidements avant libération du contour, puis l’arrêt final.
- **Rotatif** — Sur un cylindre de diamètre 40 mm, un quart de tour couvre 10π mm. Vérifier le sens de B, le passage par 360°, la continuité du motif et les exclusions du mandrin et de la contre-pointe.

Ajouter la régression à `test/*.js`. Rendre les écarts chiffrés, la tolérance justifiée, les lignes concernées et les états inconnus. La simulation ne valide ni le comportement du micrologiciel ni les dégagements du montage réel.
