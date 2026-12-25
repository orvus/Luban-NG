# 09A — Définir un repère rotatif commun au laser et à la CNC

**Statut** · review

**Priorité** · P1

**Prérequis** · [01A](01a-decrire-les-configurations-materielles-de-la-famille-a350.md), [02A](02a-lire-le-g-code-final-et-reconstituer-les-mouvements.md), [03B](03b-piloter-les-operations-independamment-des-calques.md)

**Domaines** · rotary, cnc, laser, gcode

## Résultat attendu

Passer des millimètres du dessin à l’angle de l’axe B en conservant la référence physique du brut sur le mandrin.

## Travail demandé

- Saisir diamètre mesuré, longueur, sens, origine axiale, position du zéro angulaire et référence de hauteur. Distinguer rayon du brut et profondeur de coupe.
- Centraliser la conversion réversible entre abscisse déroulée et angle B en conservant les tours entiers. Réutiliser la convention des anciens projets.
- Projeter les coordonnées dans le repère machine avec le profil de montage. Afficher les hypothèses relatives aux avances mixtes et aux capacités du firmware.

## Critères d’acceptation

- [x] Une longueur de 10π mm sur un cylindre de diamètre 40 mm représente 90°. Une longueur de 40π mm représente un tour complet.
- [x] La conversion aller-retour respecte la précision du profil avec une origine décalée et un sens inversé. Un diamètre nul est refusé.

## Tests et recette

- Comparer les coordonnées de quatre repères à 0°, 90°, 180° et 270° à celles du parcours relu.
- Tester les angles négatifs, plusieurs tours et un ancien projet cylindrique. Vérifier que le dessin ne subit pas deux conversions.

## Point de vigilance

Réduire un angle modulo 360° dans le fichier ferait disparaître des tours. Réserver cette réduction à l’affichage d’orientation.

## Vérification de la branche

[Convention, angles relus, essais Lunar, captures et limites](../validation-09a.md)

## Points d’entrée

`src/server/lib/ToolPath/XToBToolPath.js`, `src/app/ui/pages/cnc-main/modals/JobSetupView.tsx`, `src/app/ui/pages/laser-main/modals/JobSetupView.tsx`, `src/shared/lib/gcodeToolPath.js`, `src/app/machines/snapmaker-a350.ts`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
