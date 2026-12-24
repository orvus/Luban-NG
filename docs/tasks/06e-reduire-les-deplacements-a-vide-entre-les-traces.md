# 06E — Réduire les déplacements à vide entre les tracés

**Statut** · todo

**Priorité** · P1

**Prérequis** · [06D](06d-ordonner-la-gravure-et-les-decoupes-imbriquees.md), [06C](06c-preparer-les-passes-de-decoupe-et-les-attaches-de-maintien.md)

**Domaines** · laser, gcode, perf

## Résultat attendu

Gagner du temps de déplacement tout en conservant les priorités, les attaches et les consignes thermiques.

## Travail demandé

- Comparer plusieurs ordres entre tracés indépendants et choisir des points de départ autorisés sur les courbes fermées. Respecter les sens imposés.
- Proposer un mode qui espace les passages voisins pour limiter les concentrations de chaleur. Afficher les mouvements à vide, distances et temps estimés avant et après.
- Permettre de garder le trajet initial, de figer certains tracés et d’annuler le calcul.

## Critères d’acceptation

- [ ] Sur une grille de trous volontairement désordonnée, le mode trajet court réduit la distance à vide à géométrie et passes identiques. Une absence de gain préserve la solution initiale.
- [ ] Les étapes imposées par 06D, les attaches et les sens verrouillés sont respectés dans le fichier de sortie.

## Tests et recette

- Comparer les longueurs de trajet sur une grille, une série de courbes fermées et un motif avec sens verrouillé.
- Vérifier sur une découpe à plusieurs passes que les mouvements à vide se font faisceau éteint et que le mode espacé conserve tous les détails.

## Point de vigilance

Une réduction des distances ne garantit pas une réduction équivalente du temps réel. Distinguer la longueur calculée de l’estimation de durée.

## Points d’entrée

`src/app/toolpaths/ToolPathGroup.ts`, `src/server/services/task-manager/workers/generateToolPath.ts`, `src/server/services/task-manager/workers/generateGcode.js`, `src/app/ui/widgets/LaserVisualizer/`, `src/shared/lib/gcodeToolPath.js`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
