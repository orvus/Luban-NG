# Rôles et routines

Le [pilote](../../README_AGENTFLOW_FR.md) utilise par défaut deux sessions Codex distinctes, une pour coder et une pour relire. Les rôles ci-dessous permettent aussi de répartir le travail manuellement dans un client compatible. Les fichiers de rôles ne sont pas un ordonnanceur. Aucun modèle n’est lancé depuis GitHub.

| Rôle | Mission | Livrable |
| --- | --- | --- |
| `luban-plan` | Lire la fiche et ses prérequis, retrouver le chemin de calcul | Plan ordonné et cas de référence |
| `luban-dev` | Modifier un périmètre défini et ajouter les tests | Différence minimale, résultats et limites |
| `luban-review` | Examiner les changements indépendamment | Défauts démontrés, verdict et contrôles manquants |
| `luban-cam` | Vérifier les trajectoires et les invariants de fabrication | Écarts entre géométrie attendue, fichier et aperçu |

Les rôles Codex se trouvent dans [`.codex/agents/`](../../.codex/agents/). Les profils Claude sont dans [`.claude/agents/`](../../.claude/agents/). Le pilote lance explicitement ses relectures Codex avec `--sandbox read-only`. Lors d’une intervention manuelle, choisir aussi une session en lecture seule pour la planification et la revue. Un texte de rôle ne remplace pas l’isolation du processus.

## Exemples de demandes

- « Prépare 06D, identifie les changements réellement nécessaires et propose deux SVG de test. Laisse les fichiers intacts. »
- « Réalise 07A avec des opérations A, A, B, A et une panne d’écriture simulée au milieu du lot. Donne les tests et les différences. »
- « Relis 09G en vérifiant le passage par 360°, le signe de B, les cas où le diamètre est inconnu et les preuves de rendu. »

## Bilan de passage

Conserver le bilan local sous `.agentflow/` ou le reprendre dans la demande de fusion après nettoyage. Les journaux détaillés de l’automatisation restent locaux.

```markdown
### Fiche et révision de référence

### Résultat obtenu et choix effectués

### Critères vérifiés et preuves

### Commandes, codes de sortie et écarts

### Captures et contrôles G-code applicables

### Limites, décisions ouvertes et suite proposée
```
