# Contribuer à Luban NG

Commencer par le [plan](docs/plan-developpement.md) et les [tâches](docs/tasks/README.md). Pour signaler une anomalie dans une contribution, indiquer la révision, le système, un projet synthétique minimal, les étapes, l’attendu et le résultat. Écarter les coordonnées personnelles, secrets et numéros de série. Ne pas envoyer automatiquement de rapport à Luban Next ou Snapmaker.

## Développer une fiche

1. Lire [AGENTS.md](AGENTS.md) et [l’installation](docs/Development.md). Vérifier les dépendances de la fiche avec `python3 tools/backlog.py plan 06D`.
2. Créer une branche locale dédiée. Cibler la branche `main` de `orvus/Luban-NG` pour la demande de fusion. Vérifier la destination avant toute publication.
3. Écrire un test ciblé et documenter les unités, les effets sur les projets existants et la portée des vérifications. Respecter les conventions du module, les traductions et les règles de lint. Garder les modifications indépendantes séparées.
4. Suivre la [méthode de revue](docs/agentflow/revue.md), exécuter `bash scripts/verify.sh core` et, pour le logiciel, `bash scripts/verify.sh full`. Les essais physiques requièrent un opérateur et une validation distincte.
5. Présenter les preuves dans la [demande de fusion](.github/pull_request_template.md). Un changement important doit expliquer la migration et ce qui reste à vérifier. Les mises à jour de statut et d’index sont décrites dans le plan.

## Historique et licence

Pour les messages de commit, suivre [la configuration](.commitlintrc.js). Par exemple, `Fix: Preserve SVG dimensions during CNC preview`. Garder les attributions et les avis de licence lors de la reprise d’un correctif tiers. Pour une modification provenant d’un autre fork, préciser son dépôt et sa révision. Contribuer sous la licence du [projet](LICENSE).
