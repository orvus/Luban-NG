# 08F — Détecter les collisions sur tout le trajet de la tête

**Statut** · todo

**Priorité** · P1

**Prérequis** · [02B](02b-verifier-les-courses-et-la-profondeur-sur-chaque-mouvement.md), [08C](08c-afficher-progressivement-la-matiere-retiree-du-brut.md), [08E](08e-decrire-le-bridage-et-les-volumes-des-tetes.md)

**Domaines** · cnc, laser, machine, gcode

## Résultat attendu

Repérer les contacts entre outil, porte-outil, tête, matière et bridage, y compris au milieu d’un déplacement rapide.

## Travail demandé

- Filtrer les obstacles par enveloppes puis calculer les volumes balayés sur les segments et les arcs avec une borne d’erreur documentée.
- Croiser l’état courant de la matière et le montage avec chaque partie de la tête. Distinguer coupe prévue, contact parasite, proximité et données manquantes.
- Associer chaque alerte à l’obstacle, au jeu minimal estimé, à la ligne concernée et à la position où le contact débute.

## Critères d’acceptation

- [ ] Une bride étroite située au milieu d’un rapide est détectée même lorsque ses deux extrémités sont dégagées.
- [ ] Un écrou qui touche le bord d’une poche est signalé même si la pointe est libre. Une plongée de coupe autorisée reste valide.

## Tests et recette

- Tester une bride sous un arc et un trajet tangent à la marge avec deux résolutions de rendu.
- Rejouer le même passage avant puis après dégagement d’une poche et vérifier la différence entre matière présente et déjà retirée.

## Point de vigilance

La fréquence d’affichage ne doit pas gouverner le contrôle. Si la précision est insuffisante, rendre un résultat indéterminé au lieu de déclarer le trajet libre.

## Points d’entrée

`src/server/lib/cnc/`, `src/server/lib/cnc/solidSimulation/`, `src/server/services/task-manager/workers/generateSolidSimulation.ts`, `src/app/ui/widgets/WorkspaceVisualizer/ToolHead.js`, `src/app/ui/widgets/WorkspaceVisualizer/Visualizer.jsx`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
