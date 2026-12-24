# 02G — Estimer les durées par opération et expliquer les écarts

**Statut** · todo

**Priorité** · P0

**Prérequis** · [02A](02a-lire-le-g-code-final-et-reconstituer-les-mouvements.md), [02D](02d-presenter-un-rapport-de-controle-exploitable-avant-envoi.md)

**Domaines** · gcode, ui, machine, rotary

## Résultat attendu

Identifier les opérations coûteuses et comparer le temps prévu à celui constaté sur un montage donné.

## Travail demandé

- Ventiler les durées entre travail, déplacements rapides, plongées, changements de passe et temporisations. Afficher séparément les interventions humaines de durée inconnue.
- Appliquer les vitesses, accélérations disponibles et conventions de l’axe B du profil. Indiquer les hypothèses retenues et les portions impossibles à estimer.
- Afficher le total et le détail par opération, puis permettre d’inscrire un temps mesuré et d’en comparer l’écart par profil sans modifier les commandes.

## Critères d’acceptation

- [ ] Le total des contributions connues correspond au temps affiché à l’arrondi près. Un changement de fraise sans durée mesurée reste une intervention distincte.
- [ ] Désactiver une opération exclut sa durée du total après recalcul. Une estimation partielle est identifiée dans la synthèse et la comparaison.

## Tests et recette

- Vérifier un parcours théorique de 100 mm à 600 mm par minute avec accélération négligée, suivi de deux secondes d’attente. Le modèle simplifié doit donner douze secondes.
- Tester un tour de B avec convention d’avance inconnue, une avance nulle et une pause manuelle. Vérifier l’absence de durée infinie ou de temps artificiellement nul.

## Point de vigilance

Le temps de préparation et les ralentissements du contrôleur peuvent rester inconnus. Montrer la précision du modèle au lieu de promettre une durée exacte.

## Points d’entrée

`src/shared/lib/gcodeToolPath.js`, `src/app/lib/time-utils.js`, `src/app/ui/widgets/CncLaserList/ToolPathList/`, `src/app/ui/widgets/JobStatusWidget/`, `src/app/ui/widgets/GCode/`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
