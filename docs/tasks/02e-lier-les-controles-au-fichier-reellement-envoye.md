# 02E — Lier les contrôles au fichier réellement envoyé

**Statut** · todo

**Priorité** · P0

**Prérequis** · [01C](01c-verifier-la-tete-et-le-montage-a-la-connexion.md), [02D](02d-presenter-un-rapport-de-controle-exploitable-avant-envoi.md)

**Domaines** · machine, gcode, ui, test

## Résultat attendu

Empêcher la réutilisation d’un résultat de validation après modification du fichier, du profil ou du repère.

## Travail demandé

- Relier le rapport au contenu final, à la révision du profil, au repère, au montage et à la version des règles. Invalider le résultat si un de ces éléments change.
- Raccorder les parcours générés, les fichiers rouverts et les actions d’envoi ou de démarrage depuis l’espace de travail au même contrôle. Vérifier la concordance juste avant le transfert.
- Distinguer une copie locale pour diagnostic d’un fichier prêt pour la machine. En cas d’erreur bloquante ou de donnée essentielle manquante, expliquer comment corriger la situation.

## Critères d’acceptation

- [ ] Modifier une seule coordonnée dans un fichier de même nom et de même taille invalide la validation. Le contenu transmis correspond au contenu analysé.
- [ ] En cas d’échec du contrôle, d’annulation ou de changement de tête, aucun lancement ne part par la liaison série ou Wi-Fi. Le projet reste éditable.

## Tests et recette

- Remplacer le fichier pendant l’analyse puis simuler une réponse tardive de l’ancienne tâche. Vérifier le refus du transfert sur les deux canaux.
- Rejouer une ouverture directe, un export vers l’espace de travail et une reconnexion avec nouvelle origine. Vérifier que seules les données à jour sont proposées.

## Point de vigilance

Un fichier envoyé auparavant sur la machine peut échapper aux contrôles locaux. Signaler clairement ce qui peut encore être vérifié depuis Luban NG.

## Points d’entrée

`src/app/flux/workspace/`, `src/app/ui/widgets/CncLaserOutput/Output.tsx`, `src/app/ui/widgets/ConnectionFileTransfer/`, `src/server/services/machine/ConnectionManager.ts`, `src/server/services/api/api-gcode.js`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
