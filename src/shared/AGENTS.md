# Contrats partagés

Ce code est utilisé par le rendu et le serveur. Lire les consignes à la racine puis contrôler les appels dans les deux environnements.

- Isoler la géométrie et les transitions d’état dans des fonctions déterministes. Garder l’accès disque, les dépendances Electron et les communications machine hors des nouveaux calculs.
- Documenter les repères, le sens de rotation et les unités aux frontières. Distinguer millimètres, degrés sur B, avances et pourcentages. Conserver le signe, les zéros et les valeurs inconnues. Arrondir uniquement aux frontières de sortie.
- Pour `lib/gcodeParser.js` et `lib/gcodeInterpreter.js`, conserver les variantes synchrones et asynchrones, les dialectes pris en charge, les commentaires et les numéros de ligne. Comparer les résultats sur texte entier et entrée fragmentée.
- Pour `lib/SVGParser/` et `lib/DXFParser/`, préserver dimensions réelles, transformations, trous, couleurs et calques. Ne pas corriger ou éliminer silencieusement une forme ambiguë.

Ajouter sous `test/` à la racine un cas nominal, une limite et une régression avec résultat attendu calculé indépendamment. Si le format persisté évolue, relire un ancien projet et vérifier un aller-retour du nouveau format.
