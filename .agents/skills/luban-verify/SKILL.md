---
name: luban-verify
description: Choisir et exécuter les vérifications de Luban NG après une modification de fiche, d’automatisation, de code ou d’interface, puis consigner les preuves et les limites.
---

# Vérifier une tâche

Depuis la racine, lire la fiche et `README_AGENTFLOW_FR.md`. Identifier les critères qui nécessitent un test ciblé, une capture ou l’analyse d’un fichier émis. Conserver les commandes, codes de sortie et résultats.

## Choisir la portée

- Pour les fiches et l’automatisation, lancer `bash scripts/verify.sh core`.
- Pour l’application, préparer les dépendances du dépôt. Exécuter le test ciblé puis `bash scripts/verify.sh full`. Ce mode ajoute au socle `npm run build:platform`, `npm test` et `npm run lint`.
- Pour les trajectoires et les écrans, compléter avec `luban-gcode` et `luban-ui` selon les changements. Les tests utilisent des projets locaux et des canaux simulés.

## Exploiter les résultats

1. Identifier la première erreur utile. Distinguer une dépendance manquante, un défaut antérieur reproductible et une régression introduite par le changement.
2. Corriger les erreurs dans le périmètre. Rejouer le test ciblé et le niveau demandé. Si une étape reste bloquée, lancer séparément les contrôles indépendants encore possibles.
3. Pour chaque critère, noter le résultat observé, le test ou la preuve associée et ce qui reste à vérifier. Un succès de `core` seul laisse la validation applicative ouverte. Indiquer explicitement si aucun matériel n’a été utilisé.
