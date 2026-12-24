# 07B — Guider le changement manuel de fraise et le recalage

**Statut** · todo

**Priorité** · P1

**Prérequis** · [07A](07a-exporter-un-fichier-cnc-par-etape-et-par-fraise.md)

**Domaines** · cnc, machine, ui

## Résultat attendu

Retrouver la même origine sur la pièce après chaque changement de fraise, y compris si la face supérieure a été usinée.

## Travail demandé

- Illustrer la référence XY conservée et la référence Z choisie sur une zone témoin, le martyr ou une surface connue du brut.
- Présenter la longueur sortie, la fraise attendue et les conditions du montage. Enregistrer les confirmations de l’opérateur par étape.
- Invalider la reprise guidée après déplacement du brut, changement de montage, modification du fichier ou perte du repère. Ne lancer aucune commande.

## Critères d’acceptation

- [ ] L’étape suivante reste indiquée comme non préparée tant que les références requises ne sont pas confirmées.
- [ ] Une face déjà évidée ne sert pas de référence sans hauteur documentée. La fiche reste consultable hors connexion.

## Tests et recette

- Préparer une poche puis une gravure avec deux longueurs de fraise et une zone témoin intacte.
- Déplacer l’origine, rouvrir le projet et vérifier que les validations ne sont pas réutilisées. Observer zéro émission vers la machine.

## Point de vigilance

Un décalage théorique de longueur ne constitue pas une mesure de Z. Ne jamais le présenter comme un palpage réussi.

## Points d’entrée

`src/shared/lib/cncToolChange.ts`, `src/app/ui/widgets/CncLaserOutput/Output.tsx`, `src/app/ui/widgets/CncLaserList/ToolPathList/ToolPathListBox.jsx`, `src/app/ui/pages/cnc-main/modals/JobSetupView.tsx`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
