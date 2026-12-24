# 09C — Modéliser les mors, la contre-pointe et le brut en rotation

**Statut** · todo

**Priorité** · P1

**Prérequis** · [08E](08e-decrire-le-bridage-et-les-volumes-des-tetes.md), [09A](09a-definir-un-repere-rotatif-commun-au-laser-et-a-la-cnc.md)

**Domaines** · rotary, machine, ui

## Résultat attendu

Visualiser les longueurs réellement disponibles et les obstacles propres au montage rotatif installé.

## Travail demandé

- Renseigner la position de l’axe, le diamètre du mandrin, la saillie des mors, la prise du brut et la contre-pointe facultative. Distinguer cotes du profil et mesures du montage.
- Attacher chaque obstacle à la partie qui tourne ou au support fixe. Représenter les mors en fonction de l’ouverture et le rayon maximal d’un brut non circulaire.
- Superposer les zones exclues aux deux extrémités, en tenant compte du volume de la tête et de la sortie d’outil.

## Critères d’acceptation

- [ ] Un brut de 120 mm dont 15 mm sont pris au mandrin et 10 mm réservés à l’autre extrémité présente 95 mm avant application des marges supplémentaires.
- [ ] Tourner B déplace les mors sans déplacer le support de contre-pointe. Changer la longueur sortie met à jour le dégagement.

## Tests et recette

- Comparer le même cylindre avec et sans contre-pointe sur un montage A350 renseigné.
- Tester une prise plus longue que le brut, une dimension manquante et un brut carré dont la diagonale dépasse le dégagement disponible.

## Point de vigilance

Une bande réservée aux extrémités ne suffit pas pour garantir le dégagement. Garder les volumes réels pour le contrôle en mouvement.

## Points d’entrée

`src/app/ui/views/Cnc3DVisualizer/Env4Axis.jsx`, `src/app/ui/pages/cnc-main/modals/JobSetupView.tsx`, `src/app/ui/pages/laser-main/modals/JobSetupView.tsx`, `src/app/machines/snapmaker-a350.ts`, `src/app/ui/widgets/WorkspaceVisualizer/ToolHead.js`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
