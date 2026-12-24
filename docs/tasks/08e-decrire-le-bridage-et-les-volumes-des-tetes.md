# 08E — Décrire le bridage et les volumes des têtes

**Statut** · todo

**Priorité** · P1

**Prérequis** · [01A](01a-decrire-les-configurations-materielles-de-la-famille-a350.md), [05B](05b-constituer-une-bibliotheque-de-fraises-et-de-porte-outils.md), [08A](08a-relire-les-fichiers-exportes-pour-construire-la-simulation.md)

**Domaines** · ui, machine, cnc, laser

## Résultat attendu

Reproduire le montage de l’atelier pour contrôler les risques de contact au-delà de la seule pointe de fraise.

## Travail demandé

- Créer des volumes paramétrables pour le martyr, les brides, les vis, les pions, l’étau et les zones interdites. Saisir position, orientation et hauteur dans le repère retenu.
- Décrire séparément la partie coupante, la queue, la pince, l’écrou et le corps de la broche ou du laser. Relier la longueur sortie à chaque changement d’outil.
- Enregistrer des montages réutilisables par machine et par face avec marges et statut mesuré ou approximatif. Afficher les données manquantes.

## Critères d’acceptation

- [ ] Une bride fixée au plateau conserve sa position machine quand le dessin est déplacé. Un pion solidaire du brut suit le montage déclaré.
- [ ] Changer la longueur sortie modifie la hauteur de l’écrou dans l’aperçu. Toutes les cotes et marges survivent à la réouverture.

## Tests et recette

- Reconstituer un montage à deux brides et deux pions puis vérifier les coordonnées après changement d’origine.
- Supprimer la cote de l’écrou et vérifier que son contrôle demeure explicitement incomplet. Tester une hauteur invalide.

## Point de vigilance

Une dimension inconnue ne vaut pas zéro. Demander une mesure ou afficher la partie non couverte par le contrôle.

## Points d’entrée

`src/app/ui/pages/cnc-main/modals/JobSetupView.tsx`, `src/app/ui/pages/laser-main/modals/JobSetupView.tsx`, `src/app/ui/views/Cnc3DVisualizer/Env3Axis.jsx`, `src/app/ui/widgets/WorkspaceVisualizer/ToolHead.js`, `src/app/machines/snapmaker-a350.ts`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
