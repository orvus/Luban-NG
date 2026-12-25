# 00D — Produire et contrôler un installateur Windows x64

**Statut** · review

**Priorité** · P0

**Prérequis** · [00B](00b-constituer-un-corpus-de-non-regression-sans-machine.md), [00C](00c-isoler-lidentite-de-lapplication-et-ses-mises-a-jour.md)

**Domaines** · infra, test

## Résultat attendu

Obtenir un exécutable identifiable et testable à partir d’une révision précise, sans publication automatique.

## Travail demandé

- Ajouter une compilation Windows sur demande avec sous-modules en HTTPS, environnement documenté, construction puis packaging x64.
- Joindre aux artefacts le journal de build, la révision, les versions et la somme de contrôle. Auditer les étapes de publication héritées avant toute sortie.
- Documenter la vérification d’un profil vierge et la réouverture des projets de référence.

## Critères d’acceptation

- [x] Le paquet d’essai reste un artefact de compilation disponible pour le testeur. Le processus ne crée ni tag ni release.
- [ ] Une machine Windows de test ouvre les quatre projets synthétiques sans périphérique branché. L’état de signature du paquet est explicite.

## Tests et recette

- Vérifier le comportement en l’absence de sous-module et de secrets de signature.
- Installer puis désinstaller dans une VM et comparer les profils avant et après. Vérifier l’empreinte sur le fichier réellement testé.

## Point de vigilance

Une compilation Linux ne constitue pas un essai d’installation sous Windows. Isoler les publications des vérifications de contributions.

## Recette et preuves

[Essai Windows x64](../test-windows.md) · [Résultats de la CI](../ci-ng.md)

## Points d’entrée

`build/electron-builder.sh`, `electron-builder.yml`, `.github/workflows/`, `src/main.js`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
