# 08D — Comparer la matière restante au modèle cible

**Statut** · todo

**Priorité** · P1

**Prérequis** · [08C](08c-afficher-progressivement-la-matiere-retiree-du-brut.md)

**Domaines** · cnc, ui, data

## Résultat attendu

Distinguer ce que la passe suivante doit retirer, ce que l’outil ne peut pas atteindre et ce qui a déjà été usiné en excès.

## Travail demandé

- Transformer le modèle cible, les surépaisseurs et les attaches dans le repère du brut. Comparer les surfaces à la fin de chaque opération.
- Afficher des cartes distinctes pour le surplus à reprendre, les zones volontairement protégées, les manques de matière et les zones hors d’atteinte géométrique.
- Mesurer les écarts et le volume résiduel. Distinguer une impossibilité due au diamètre ou à la longueur utile d’un parcours simplement incomplet.

## Critères d’acceptation

- [ ] Le fond d’une poche ébauchée avec 0,3 mm de réserve est reconnu comme prévu à cette étape. La même réserve après finition apparaît comme défaut.
- [ ] Un angle inaccessible à une grosse fraise est localisé. La carte ne classe jamais une attache prévue parmi les défauts.

## Tests et recette

- Comparer une rainure étroite avec deux diamètres et un fond dépassé volontairement de plusieurs cellules.
- Vérifier qu’un fichier sans modèle cible permet la lecture mais affiche une comparaison indisponible. Tester une tolérance inférieure au pas de grille.

## Point de vigilance

Un écart inférieur à la résolution de simulation ne peut pas être certifié. Afficher la résolution et les régions non évaluées.

## Points d’entrée

`src/server/lib/cnc/solidSimulation/`, `src/app/lib/renderer/SolidSimRenderer.js`, `src/server/lib/cnc/solidSimulation/bitProfile.ts`, `src/server/lib/MeshProcess/`, `src/app/ui/widgets/CNCVisualizer/Visualizer.tsx`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
