# 00C — Isoler l’identité de l’application et ses mises à jour

**Statut** · review

**Priorité** · P0

**Prérequis** · [00A](00a-reproduire-lenvironnement-de-developpement-sur-windows-et-wsl.md)

**Domaines** · infra, ui, data

## Résultat attendu

Installer Luban NG à côté de Luban et Luban Next sans remplacer une installation ni réutiliser son profil à son insu.

## Travail demandé

- Inventorier noms, identifiant d’application, raccourcis, stockage local, associations de fichiers, serveur local, télémétrie et canaux de mise à jour.
- Créer une identité Luban NG cohérente dans les métadonnées, l’interface et le packaging. Conserver les crédits, la licence et les formats existants.
- Prévoir une migration facultative par copie avec sauvegarde. Neutraliser tout téléchargement de mise à jour amont tant que le canal NG n’est pas validé.

## Critères d’acceptation

- [x] Une installation et une désinstallation de test laissent les autres applications et leur configuration intactes.
- [x] Aucun exécutable amont n’est proposé comme mise à jour NG. Le menu À propos donne la provenance réelle du binaire.

## Tests et recette

- Démarrer sur un profil temporaire contenant des réglages amont puis refuser et accepter la copie dans deux scénarios distincts.
- Simuler une réponse de mise à jour amont et une absence de réseau. Vérifier qu’aucun paquet n’est installé.

## Point de vigilance

Valider les noms sur les plateformes prises en charge avant diffusion. Ne jamais modifier les profils réels pour tester.

## Vérification de la branche

[Profils, copie facultative et captures avant/après](../identite-ng.md)

[Recette et limites du lot 00A–00C](../validation-00abc.md)

## Points d’entrée

`electron-builder.yml`, `src/package.json`, `src/main.js`, `package.json`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
