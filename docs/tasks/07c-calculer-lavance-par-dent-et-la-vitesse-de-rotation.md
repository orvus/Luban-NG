# 07C — Calculer l’avance par dent et la vitesse de rotation

**Statut** · todo

**Priorité** · P1

**Prérequis** · [05D](05d-comparer-les-parametres-de-coupe-cnc-aux-donnees-de-la-fraise.md)

**Domaines** · cnc, ui, data

## Résultat attendu

Relier les valeurs enregistrées pour le couple matière et fraise aux paramètres réellement utilisables sur le module CNC 200 W.

## Travail demandé

- Brancher le calculateur interactif sur la fonction de 05D et compléter la résolution de la vitesse de rotation. Verrouiller les entrées choisies et recalculer la grandeur restante. Distinguer avance de coupe et plongée.
- Comparer le résultat aux limites du profil actif. Montrer la provenance des valeurs et les écarts avant toute copie vers l’opération.
- Distinguer la consigne de broche prise en charge par le profil d’une rotation simplement supposée pour le calcul.

## Critères d’acceptation

- [ ] Pour deux dents à 12 000 tr/min et 0,02 mm par dent, le résultat mathématique est 480 mm/min. Le calcul inverse retrouve 0,02.
- [ ] Une entrée absente, négative, nulle ou hors plage interdit l’application et explique le problème. Aucun réglage ne change sans action explicite.

## Tests et recette

- Tester les conversions aller-retour avec virgule décimale et point décimal.
- Changer de fraise et de matière puis vérifier que la plongée et la profondeur par passe restent indépendantes.

## Point de vigilance

Une relation arithmétique seule ne valide pas les conditions de coupe. Garder les valeurs d’essai distinctes des profils validés.

## Points d’entrée

`src/app/ui/views/ToolPathConfigurations/cnc/CncParameters.jsx`, `src/app/ui/views/ToolPathConfigurations/cnc/ToolParameters.jsx`, `src/app/ui/views/ToolPathConfigurations/cnc/GcodeParameters.jsx`, `src/app/flux/cnc/index.ts`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
