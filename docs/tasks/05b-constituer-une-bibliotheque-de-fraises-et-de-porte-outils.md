# 05B — Constituer une bibliothèque de fraises et de porte-outils

**Statut** · review

**Priorité** · P1

**Prérequis** · [01A](01a-decrire-les-configurations-materielles-de-la-famille-a350.md), [05A](05a-centraliser-les-matieres-et-les-epaisseurs-mesurees.md)

**Domaines** · cnc, data, ui

## Résultat attendu

Choisir la fraise montée sur le module CNC 200 W et partager sa géométrie entre les réglages, les contrôles et la simulation.

## Travail demandé

- Enregistrer référence, fabricant, photo, profil plat, hémisphérique ou en V, diamètre de coupe et de queue, rayon ou diamètre de pointe, angle inclus et nombre de dents.
- Distinguer longueur totale, longueur taillée utile, sortie réelle de l’outil et encombrement de la pince. Vérifier la compatibilité avec les montages déclarés.
- Proposer recherche, duplication, favoris et archivage. Conserver les anciennes définitions et signaler les cotes encore inconnues.

## Critères d’acceptation

- [x] Deux fraises de même diamètre et de longueurs utiles différentes restent identifiables séparément. La fiche de l’opération affiche la référence et la sortie retenues.
- [x] Pour une fraise en V de 90° à pointe théorique nulle, la largeur à 1 mm de profondeur vaut 2 mm si la géométrie de l’outil le permet.

## Tests et recette

- Charger les trois types de fraise, modifier le montage et vérifier la concordance entre sélection, calcul du profil et aperçu.
- Tester une sortie supérieure à la longueur totale, zéro dent, une pince incompatible et une ancienne fiche sans longueur utile.

## Point de vigilance

Le diamètre de queue ne doit jamais servir de largeur de coupe par défaut sur une fraise en V. Signaler les données insuffisantes.

[Recette, captures et limites de la bibliothèque de fraises](../validation-05b.md)

## Points d’entrée

`src/app/ui/views/CncToolManager/`, `src/app/ui/views/ToolPathConfigurations/cnc/`, `src/app/flux/cnc/`, `src/server/lib/cnc/vbitPocketDiameter.ts`, `src/server/lib/cnc/solidSimulation/bitProfile.ts`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
