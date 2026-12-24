# Tests reproductibles sans machine

- Placer chaque entrée Tape directement dans `test/*.js`. La commande `npm test` ne parcourt pas les sous-dossiers. Réserver `test/fixtures/` aux petites données d’essai synthétiques. Pour TypeScript, suivre l’amorçage de `test/solidSimulation.js`.
- Pour un défaut, reproduire l’échec avant correction. Couvrir ensuite le cas nominal, une limite et une régression voisine. Calculer le résultat attendu à partir des cotes du cas. Justifier chaque tolérance par l’unité ou la résolution.
- Simuler les échanges en mémoire et utiliser une horloge contrôlée. Tester les refus, délais et déconnexions sans réseau, découverte de périphériques ni port série. Terminer chaque test et libérer les ressources temporaires même en cas d’échec.
- Vérifier les mouvements et états du G-code réellement émis. Conserver des assertions sur le texte exact pour les en-têtes et les protocoles. Toute évolution d’une référence doit expliquer le changement observé.

## Exécution depuis la racine

Pour cibler un cas, adapter le nom du fichier après avoir préparé les dépendances.

```bash
npm run build:platform
./node_modules/.bin/tape -r @babel/register test/solidSimulation.js
```

Exécuter ensuite `bash scripts/verify.sh full` pour la validation applicative. Le mode `core` couvre les fiches et l’automatisation. Distinguer tests exécutés, contrôles bloqués et validation matérielle éventuelle.
