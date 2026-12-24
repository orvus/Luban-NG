# Plan de développement de Luban NG

Le [catalogue](tasks/README.md) fait foi. Les lots regroupent des domaines et les liens entre fiches indiquent les prérequis réels. Une tâche encore ouverte ne constitue ni une promesse de compatibilité ni une fonction disponible.

## Première série proposée

| Étape | Fiches | Résultat que le relecteur doit pouvoir vérifier |
| --- | --- | --- |
| Préparer | 00A, 00B | Reproduire le poste de développement et rejouer les cas de référence sans équipement. |
| Cadrer la machine | 01A, 01B, 01C | Distinguer les quatre combinaisons tête et montage, les courses disponibles et les informations manquantes. |
| Isoler un défaut connu | 01E | Comparer deux SVG visuellement identiques qui utilisaient des unités internes différentes et mesurer le coût de l’aperçu. |
| Relire la sortie | 02A, 02B, 02C, 02D, 02E | Retrouver la ligne fautive sur le programme exporté et invalider le rapport dès qu’une entrée change. |
| Préparer la fabrication | 03A, 03B, 05A, 05B, 07A | Passer d’une ébauche à une finition avec deux outils et deux fichiers autonomes. |

Les tâches 00C à 00G préparent en parallèle une application distincte, sa distribution et les preuves attendues. La revue de 00F sert notamment aux ports éventuels de [rmcc/Luban](https://github.com/rmcc/Luban) et [TechJeeper/LubanCNC](https://github.com/TechJeeper/LubanCNC).

## Scénarios de bout en bout

- **Laser** — Importer un SVG multicolore, convertir un trait en contour, détecter un doublon, appliquer la compensation mesurée et vérifier la libération de la pièce en dernier. Examiner 04E, 06A, 06B et 06D.
- **CNC** — Préparer une poche, le maintien et une finition. Rejouer le fichier réel et localiser un conflit simulé entre une bride et la pince. Examiner 07A, 07F, 07G et 08F.
- **Rotatif** — Faire franchir le raccord à un motif, contrôler les deux tours d’une hélice et visualiser la proximité d’un mors. Examiner 09D, 09G et 09I.
- **Hybride** — Préparer le fraisage et la gravure avec un point témoin indépendant. Simuler une perte du repère et vérifier que la reprise est suspendue. Examiner 11A à 11E.
- **Interface** — Rejouer les scénarios en français, sur écran étroit, avec annulation puis réouverture et captures comparables. Examiner 00G et le lot 13.

## Faire vivre les fiches

Les métadonnées Markdown de chaque fiche sont lues par [backlog.py](../tools/backlog.py). Une fiche suit normalement `todo` → `active` → `review` → `done`. Utiliser `blocked` en cas de décision manquante et expliquer le blocage dans la fiche. La validation finale est volontaire. Cocher les critères démontrés, ajouter le bilan de recette et vérifier les prérequis avant de marquer une tâche terminée. Les agents d’une file automatique gardent les fiches intactes.

Pour ajouter une tâche, reprendre la structure d’une fiche du lot, utiliser un identifiant inédit de deux chiffres suivis d’une lettre majuscule, un nom de fichier en minuscules et des liens relatifs directs vers les prérequis. Sans prérequis, inscrire `Aucun`. Conserver au moins deux travaux, deux critères et deux tests. Après modification, régénérer et vérifier l’index.

```bash
python3 tools/backlog.py index
python3 tools/backlog.py check
python3 tools/backlog.py ready
python3 tools/backlog.py plan 09J
python3 tools/backlog.py contracts 07A
```

Les commandes de consultation ne lancent ni modèle ni machine. Pour le passage d’une fiche à la suivante, suivre le [guide AgentFlow](../README_AGENTFLOW_FR.md).
