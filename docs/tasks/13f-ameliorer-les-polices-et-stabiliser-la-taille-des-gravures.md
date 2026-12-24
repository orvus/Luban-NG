# 13F — Améliorer les polices et stabiliser la taille des gravures

**Statut** · todo

**Priorité** · P2

**Prérequis** · [03C](03c-rendre-lhistorique-et-les-commandes-annuler-et-retablir-fiables.md), [13A](13a-simplifier-les-espaces-de-travail-cnc-et-laser.md)

**Domaines** · ui, import, laser, cnc, test

## Résultat attendu

Choisir une famille, une graisse et un style réellement disponibles et conserver la taille physique du lettrage après modification.

## Travail demandé

- Auditer les changements ac80837, 59aef2b et 447a93d de rmcc/Luban sur les métriques, la détection des polices et les variantes. Reprendre uniquement les corrections vérifiées sur les plateformes ciblées.
- Indexer les variantes par famille et style, prévisualiser le résultat et conserver les références choisies. Distinguer taille typographique et hauteur réelle du tracé.
- Signaler les glyphes et polices manquants à la réouverture. Proposer une substitution prévisualisée ou la conservation du tracé existant sans remplacement silencieux.

## Critères d’acceptation

- [ ] Ajouter une descendante ou une majuscule accentuée conserve le corps et la ligne de base du texte. Les autres lettres ne rétrécissent pas pour conserver leur ancienne boîte.
- [ ] Une variante italique ou grasse reste sélectionnée après réouverture. L’absence de police sur un autre ordinateur est visible avant régénération.

## Tests et recette

- Comparer les tracés de « mer », « mère » et « père » à corps fixe avec une police de test puis contrôler les glyphes communs.
- Charger un projet avec une variante indisponible et une police contenant seulement une partie des caractères. Vérifier la conservation de la géométrie avant acceptation du remplacement.

## Point de vigilance

Les polices de deux postes peuvent partager un nom et présenter des métriques différentes. Préserver la référence et afficher les changements de dimensions avant validation.

## Points d’entrée

`src/shared/lib/FontManager.js`, `src/app/ui/widgets/CncLaserShared/TextParameters.jsx`, `src/app/ui/SVGEditor/TextActions.js`, `src/app/flux/text/`, `src/server/services/api/api-svg.js`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
