# 13D — Personnaliser les raccourcis et les menus contextuels

**Statut** · todo

**Priorité** · P2

**Prérequis** · [13A](13a-simplifier-les-espaces-de-travail-cnc-et-laser.md)

**Domaines** · ui, machine, test

## Résultat attendu

Accélérer les manipulations fréquentes au clavier et retrouver les mêmes commandes depuis la sélection.

## Travail demandé

- Créer un registre partagé de commandes pour le dessin, les calques, les opérations et la navigation. Afficher les raccourcis dans les menus et proposer leur recherche.
- Permettre la réaffectation des touches, la détection des conflits par contexte et la restauration des valeurs par défaut. Tenir compte des claviers AZERTY et QWERTY.
- Isoler la saisie de texte, les dialogues, la console et les fenêtres secondaires. Séparer les commandes d’édition du pilotage physique.

## Critères d’acceptation

- [ ] Une action disponible au clavier et dans le menu contextuel obtient le même résultat et la même entrée d’historique.
- [ ] Les touches de déplacement d’un dessin n’envoient aucun ordre machine. Une combinaison déjà affectée dans le même contexte est signalée avant enregistrement.

## Tests et recette

- Réaffecter la duplication d’opération, redémarrer puis restaurer les raccourcis par défaut. Vérifier les libellés des menus.
- Saisir des caractères accentués, une valeur négative ou du texte dans la console avec un panneau détaché. Vérifier l’absence de suppression ou de déplacement parasite.

## Point de vigilance

Un raccourci global reçu depuis deux fenêtres peut déclencher une action imprévue. Restreindre le traitement à la fenêtre et au contexte actifs.

## Points d’entrée

`src/app/lib/shortcut/`, `src/app/config/menu/`, `src/app/ui/SVGEditor/`, `src/app/ui/widgets/ConnectionControl/`, `src/app/ui/pages/global-modals/settings-modal/`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
