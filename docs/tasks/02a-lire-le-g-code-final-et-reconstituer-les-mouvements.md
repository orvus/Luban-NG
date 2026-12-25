# 02A — Lire le G-code final et reconstituer les mouvements

**Statut** · review

**Priorité** · P0

**Prérequis** · [00B](00b-constituer-un-corpus-de-non-regression-sans-machine.md), [01A](01a-decrire-les-configurations-materielles-de-la-famille-a350.md)

**Domaines** · gcode, data, test

## Résultat attendu

Donner aux contrôles et à la simulation une lecture commune du fichier réellement exporté ou importé.

## Travail demandé

- Étendre le lecteur existant pour traiter un flux de lignes. Conserver pour chaque événement la ligne source, l’opération si elle est connue, les unités, le repère et les états avant et après.
- Interpréter les déplacements rapides et de travail, les arcs pris en charge, les positions absolues ou relatives, les décalages d’origine, les avances, les pauses et l’axe B. Garder les angles en degrés.
- Distinguer ce que le lecteur comprend de ce que le profil machine permet. Signaler les commandes inconnues ou ambiguës avec leur effet possible sur la suite.

## Critères d’acceptation

- [x] Un même programme lu par blocs ou d’un seul tenant donne les mêmes positions et les mêmes diagnostics, avec des numéros de ligne stables.
- [x] Une position non initialisée ou une commande de mouvement non comprise rend la portion concernée indéterminée. Aucune coordonnée n’est inventée.

## Tests et recette

- Comparer deux trajets équivalents exprimés en millimètres absolus puis en pouces relatifs avec changements de mode, commentaires et lignes sans code de mouvement répété.
- Tester un arc, un tour de B, une remise à zéro, un nombre invalide et une fin de fichier sans saut de ligne. Vérifier la première ligne indéterminée.

## Point de vigilance

Le dernier état d’une analyse ne doit jamais contaminer le fichier suivant. Le lecteur ne communique pas avec la machine.

[Lecture et reproduction hors ligne](../validation-02a.md)

## Points d’entrée

`src/shared/lib/gcodeParser.js`, `src/shared/lib/gcodeInterpreter.js`, `src/shared/lib/gcodeToolPath.js`, `src/server/lib/parseGcodeHeader.js`, `test/fixtures/`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
