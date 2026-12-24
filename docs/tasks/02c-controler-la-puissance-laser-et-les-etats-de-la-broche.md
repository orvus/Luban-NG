# 02C — Contrôler la puissance laser et les états de la broche

**Statut** · todo

**Priorité** · P0

**Prérequis** · [01C](01c-verifier-la-tete-et-le-montage-a-la-connexion.md), [02A](02a-lire-le-g-code-final-et-reconstituer-les-mouvements.md)

**Domaines** · gcode, machine, cnc, laser, test

## Résultat attendu

Détecter les séquences incompatibles avec la tête choisie et les phases où l’outil pourrait rester actif hors usinage.

## Travail demandé

- Reconstituer l’état de l’outil selon le dialecte du profil, notamment la modulation laser, l’arrêt, le démarrage de broche et les changements de consigne. Distinguer consigne et état réellement mesuré.
- Contrôler les domaines documentés de puissance, de vitesse et d’avance, les déplacements de liaison, l’entrée en matière, les pauses, les changements d’outil et la fin du fichier.
- Vérifier explicitement les séquences multifraises de Luban-Next. Ne pas considérer M600 comme une pause CNC validée sans preuve pour le firmware et le canal utilisés.

## Critères d’acceptation

- [ ] Une puissance hors plage, un mouvement laser avec émission indésirable ou une fin de programme sans arrêt vérifiable renvoient le premier emplacement en cause.
- [ ] Le rapport distingue une commande interdite, un comportement firmware inconnu et un simple réglage inhabituel. Les plages proviennent du profil actif.

## Tests et recette

- Rejouer les fichiers valides laser et CNC, puis retirer le dernier arrêt ou déplacer une activation avant un trajet de liaison. Vérifier la ligne et l’état signalés.
- Comparer deux dialectes simulés donnant un sens différent à la même consigne. Tester un changement de fraise avec pause non prise en charge.

## Point de vigilance

Une commande identique peut avoir des effets différents selon la tête. Une sémantique inconnue interdit toute conclusion positive sur l’état de l’outil.

## Points d’entrée

`src/shared/lib/gcodeInterpreter.js`, `src/shared/lib/cncToolChange.ts`, `src/server/services/task-manager/workers/generateGcode.js`, `src/app/machines/snapmaker-2-toolheads.ts`, `test/cncToolChange.js`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
