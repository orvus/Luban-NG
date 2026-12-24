# 04G — Combiner les formes et décaler leurs contours

**Statut** · todo

**Priorité** · P1

**Prérequis** · [04D](04d-reparer-les-traces-avec-un-apercu-avant-validation.md)

**Domaines** · ui, cnc, laser

## Résultat attendu

Créer une pièce percée, un cadre ou une marge à partir de formes existantes sans repasser par un logiciel de dessin.

## Travail demandé

- Compléter les opérations booléennes par union, intersection, différence ordonnée et différence symétrique avec aperçu des îlots et trous.
- Proposer un décalage intérieur ou extérieur chiffré, réglable par contour, avec choix du raccord. Signaler les contours qui disparaissent.
- Conserver les sources rééditables et demander quelle opération attribuer lorsque les entrées diffèrent.

## Critères d’acceptation

- [ ] Sur deux carrés de 10 mm décalés de 5 mm en X, les surfaces d’union et d’intersection sont de 150 et 50 mm².
- [ ] Un décalage intérieur de 1 mm sur un carré de 20 mm donne 18 mm de côté. Le dessin d’origine est récupérable après sauvegarde.

## Tests et recette

- Vérifier une soustraction avec un trou et un îlot puis inverser l’ordre des opérandes.
- Traiter deux contours tangents, une forme ouverte et un décalage qui efface un petit trou. Contrôler les avertissements.

## Point de vigilance

Le décalage de dessin et la compensation de l’outil peuvent se cumuler. Rendre les deux contributions visibles avant export.

## Points d’entrée

`src/app/ui/views/model-operation-overlay/SVGClippingOverlay.tsx`, `src/server/services/task-manager/workers/svgClipping.ts`, `src/shared/lib/clipper/`, `src/shared/lib/union-shapes.js`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
