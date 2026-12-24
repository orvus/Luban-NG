# 01F — Établir la matrice de compatibilité et le registre des anomalies

**Statut** · todo

**Priorité** · P0

**Prérequis** · [01C](01c-verifier-la-tete-et-le-montage-a-la-connexion.md), [01D](01d-controler-le-repere-de-travail-et-les-deplacements-manuels.md), [01E](01e-reproduire-et-corriger-la-surallocation-de-lapercu-cnc-signalee-d.md)

**Domaines** · machine, docs, test, cnc, laser, rotary

## Résultat attendu

Identifier les fonctions fiables pour chaque montage et rendre reproductibles les écarts entre le dépôt officiel, Luban-Next et Luban NG.

## Travail demandé

- Croiser les deux têtes, les modes à plat et rotatif, les kits déclarés et les liaisons disponibles. Distinguer non applicable, à confirmer, testé hors ligne, vérifié sur machine et en échec.
- Auditer les incidents connus sur l’ouverture, les objets masqués, les parcours périmés, le cadrage, la caméra, le changement de tête et la génération des fichiers. Relier chaque constat à un exemple minimal et à sa révision.
- Conserver le résultat attendu, le résultat observé, les versions et la preuve pour chaque essai. Rattacher les anomalies confirmées à un test et à une fiche de correction.

## Critères d’acceptation

- [ ] Chaque combinaison du périmètre a un état et une justification. Le tableau permet de filtrer par tête, mode, version et gravité.
- [ ] Un échec de génération, de suivi du repère ou de contrôle de tête est visible séparément des défauts d’affichage.

## Tests et recette

- Rejouer les quatre projets de référence sur contrôleur simulé, puis vérifier que les cases de validation matérielle restent inchangées.
- Injecter un G-code résiduel après changement de document et vérifier qu’une anomalie précise indique la séquence pour la reproduire.

## Point de vigilance

Un test simulé ne garantit pas la compatibilité physique. Documenter les essais manuels restant à faire sans lancer de travail réel depuis la suite automatique.

## Points d’entrée

`test/`, `docs/`, `src/app/flux/project/`, `src/app/flux/workspace/`, `src/app/ui/widgets/ConnectionFileTransfer/`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
