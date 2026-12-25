# 00A — Reproduire l’environnement de développement sur Windows et WSL

**Statut** · review

**Priorité** · P0

**Prérequis** · Aucun

**Domaines** · infra, docs, test

## Résultat attendu

Permettre à un contributeur de lancer l’éditeur hors connexion machine depuis un clone propre et d’identifier la première dépendance manquante.

## Travail demandé

- Inventorier Node, npm, Git Bash, Python, compilateur C++, Electron et les trois sous-modules aux révisions attendues. Partir de la chaîne Windows de Luban Next et documenter les écarts.
- Reproduire l’installation dans deux clones distincts pour Windows et WSL. Vérifier la compilation des modules natifs et de luban-platform.
- Ajouter une commande locale de diagnostic sans réseau qui affiche les versions et distingue un sous-module absent d’un échec d’ABI.

## Critères d’acceptation

- [ ] Une procédure documentée permet de démarrer l’éditeur jusqu’aux espaces CNC et laser sur Windows avec un profil vierge.
- [x] Le diagnostic identifie précisément les prérequis manquants sans modifier le système. Les résultats WSL et Windows sont distingués.

## Tests et recette

- Rejouer le diagnostic sans un sous-module puis avec toutes les révisions attendues dans une copie jetable.
- Vérifier le chemin contenant des espaces et le lancement hors connexion avec ports série factices.

## Point de vigilance

Les binaires natifs et les répertoires de sortie ne doivent pas être partagés entre Windows et WSL. Documenter les contrôles qui restent à faire sur un autre système.

## Vérification de la branche

[Recette et limites du lot 00A–00C](../validation-00abc.md)

Les compilations Windows et Linux sont validées. Restent le parcours graphique complet sur Windows avec un profil vierge et la reproduction dans un clone WSL indépendant. Les captures Linux ne valident pas ces deux cas.

## Points d’entrée

`docs/Development.md`, `package.json`, `build/electron-rebuild.sh`, `.gitmodules`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
