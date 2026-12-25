# 01A — Décrire les configurations matérielles de la famille A350

**Statut** · review

**Priorité** · P0

**Prérequis** · [00A](00a-reproduire-lenvironnement-de-developpement-sur-windows-et-wsl.md)

**Domaines** · machine, data, cnc, laser, rotary

## Résultat attendu

Retrouver son montage sans ressaisir la machine, la tête, les accessoires et le mode de travail à chaque projet.

## Travail demandé

- Réutiliser les identifiants de Luban pour A350, A350T et F350. Conserver la variante déclarée lorsqu’elle est connue et autoriser une variante à confirmer.
- Définir un profil nommé avec tête, plateau, mode à plat ou rotatif, Quick Swap et kit de renforts. Distinguer présent, absent et inconnu.
- Associer à chaque capacité et limite sa source, sa version et son niveau de validation. Enregistrer dans le projet la révision du profil choisie.

## Critères d’acceptation

- [x] Quatre exemples associent la CNC 200 W ou le laser 10 W à chacun des deux modes. Ils n’activent aucun accessoire non déclaré.
- [x] L’ouverture d’un projet plus ancien conserve sa géométrie et signale les informations manquantes avant toute utilisation machine.

## Tests et recette

- Sérialiser puis relire les quatre exemples et comparer leurs identifiants, options et révisions.
- Charger un ancien projet identifié seulement comme A350 et vérifier qu’aucune variante ni aucun kit n’est déduit.

## Point de vigilance

Une famille commerciale ne décrit pas le montage physique. Garder les valeurs inconnues explicites et ne jamais les transformer en capacités validées.

## Vérification de la branche

[Utilisation, profils de référence, captures et réserves de validation](../validation-01a.md)

## Points d’entrée

`src/app/machines/snapmaker-a350.ts`, `src/app/machines/snapmaker-2-toolheads.ts`, `src/app/machines/snapmaker-2-modules.ts`, `packages/luban-platform/src/machine-definition/`, `src/app/flux/machine/`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
