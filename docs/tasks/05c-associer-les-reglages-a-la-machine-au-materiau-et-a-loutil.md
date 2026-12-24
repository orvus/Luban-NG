# 05C — Associer les réglages à la machine, au matériau et à l’outil

**Statut** · todo

**Priorité** · P1

**Prérequis** · [03B](03b-piloter-les-operations-independamment-des-calques.md), [05A](05a-centraliser-les-matieres-et-les-epaisseurs-mesurees.md), [05B](05b-constituer-une-bibliotheque-de-fraises-et-de-porte-outils.md)

**Domaines** · ui, data, cnc, laser

## Résultat attendu

Reprendre un usinage réussi avec le bon module, la bonne épaisseur et les mêmes conditions de coupe.

## Travail demandé

- Indexer les réglages par machine, module, opération, matière, plage d’épaisseur et fraise ou optique. Distinguer les essais personnels des paramètres constructeur.
- Conserver en CNC vitesse de broche, avances, plongée, profondeur de passe, recouvrement et surépaisseur. En laser conserver vitesse, puissance, passes, décalage focal, intervalle et mode de remplissage.
- Présenter les réglages exacts avant les correspondances partielles, montrer les écarts et conserver une copie datée dans le projet à chaque application.

## Critères d’acceptation

- [ ] Passer du laser 10 W à une autre tête rend le réglage précédent incompatible tant que le profil ne correspond pas.
- [ ] Après modification du catalogue, un projet rouvert restitue ses réglages d’origine et propose une comparaison avant mise à jour.

## Tests et recette

- Enregistrer des réglages différents pour deux épaisseurs et deux fraises, changer un seul critère et contrôler les correspondances affichées.
- Retirer l’outil du catalogue puis vérifier la lecture de l’ancien projet et l’impossibilité de réutiliser silencieusement une autre référence.

## Point de vigilance

Une concordance partielle peut donner des paramètres inadaptés. Ne jamais interpoler automatiquement une puissance ou une profondeur de passe entre deux profils.

## Points d’entrée

`src/app/ui/views/ProfileManagerForLaserCnc/`, `src/app/ui/views/ToolPathConfigurations/`, `src/app/toolpaths/ToolPath.ts`, `src/app/flux/project/`, `src/server/services/api/api-profile-definitions.js`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
