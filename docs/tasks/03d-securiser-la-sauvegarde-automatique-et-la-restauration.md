# 03D — Sécuriser la sauvegarde automatique et la restauration

**Statut** · todo

**Priorité** · P1

**Prérequis** · [03B](03b-piloter-les-operations-independamment-des-calques.md), [03C](03c-rendre-lhistorique-et-les-commandes-annuler-et-retablir-fiables.md)

**Domaines** · data, ui, test

## Résultat attendu

Récupérer le travail en cours après un arrêt brutal sans écraser la dernière version choisie par l’utilisateur.

## Travail demandé

- Versionner le format et adapter la sauvegarde automatique existante aux calques, paramètres, opérations, ressources et repères. Distinguer document enregistré, brouillon et résultats temporaires.
- Écrire une copie de récupération cohérente hors du fichier original, vérifier sa relecture puis conserver les dernières révisions valides selon une limite documentée.
- Au redémarrage, proposer un choix daté entre brouillon et version enregistrée. Signaler les ressources indisponibles, les versions incompatibles et les erreurs d’écriture.

## Critères d’acceptation

- [ ] Après interruption pendant l’écriture, la dernière copie entièrement lisible reste disponible. Restaurer ouvre une copie indépendante à enregistrer explicitement.
- [ ] Changer uniquement l’ordre ou l’activation d’une opération déclenche une sauvegarde. Un document restauré ne contient aucune autorisation de lancement antérieure.

## Tests et recette

- Interrompre l’écriture à plusieurs étapes et simuler un disque plein. Vérifier l’intégrité du document original et le diagnostic présenté.
- Ouvrir deux projets de même nom dans deux dossiers, restaurer leurs brouillons respectifs et vérifier que les images et les opérations restent associées au bon projet.

## Point de vigilance

Une récupération qui mélange deux révisions peut déplacer la fabrication. Rattacher les ressources à la même révision que les données du document.

## Points d’entrée

`src/app/flux/project/index.ts`, `src/app/lib/indexDB/`, `src/server/services/api/api-file.js`, `src/server/lib/archive.js`, `src/app/config/menu/fileMenu.ts`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
