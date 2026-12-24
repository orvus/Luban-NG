# 00B — Constituer un corpus de non-régression sans machine

**Statut** · active

**Priorité** · P0

**Prérequis** · [00A](00a-reproduire-lenvironnement-de-developpement-sur-windows-et-wsl.md)

**Domaines** · test, infra, gcode, machine

## Résultat attendu

Connaître les résultats de la base Luban Next et rendre mesurables les évolutions de Luban NG.

## Travail demandé

- Relever les résultats initiaux de npm test, du lint et du build. Réduire les échecs à des exemples minimaux, avec une fiche pour tout écart non résolu.
- Créer de petits projets synthétiques à plat et sur cylindre pour chaque tête avec entrées SVG, DXF, relief et sortie attendue. Simuler les canaux série, réseau et la caméra.
- Séparer les assertions sur les unités, les limites, le sens de rotation et l’ordre des opérations des métadonnées variables. Versionner le protocole de mise à jour des références.

## Critères d’acceptation

- [ ] Un clone préparé rejoue les quatre combinaisons sans ouvrir de port ni envoyer une commande. Les jeux de données sont libres et reproductibles.
- [ ] Une mutation d’unité ou d’angle échoue sur une assertion nommée. Deux exécutions identiques produisent les mêmes résultats.

## Tests et recette

- Lancer deux fois la suite et comparer ses sorties normalisées. Vérifier que les fichiers test/*.js sont découverts.
- Injecter une erreur de facteur 25,4 et une inversion de B. Exiger un échec distinct pour chaque cas.

## Point de vigilance

Le comportement historique peut comporter un défaut. Consigner séparément référence observée et résultat métier attendu.

## Points d’entrée

`test/`, `src/shared/lib/gcodeParser.js`, `src/server/services/machine/`, `src/server/lib/parseGcodeHeader.js`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
