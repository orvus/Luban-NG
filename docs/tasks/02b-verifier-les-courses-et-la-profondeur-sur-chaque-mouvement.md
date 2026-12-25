# 02B — Vérifier les courses et la profondeur sur chaque mouvement

**Statut** · review

**Priorité** · P0

**Prérequis** · [01B](01b-calculer-les-courses-utiles-avec-quick-swap-et-les-renforts.md), [02A](02a-lire-le-g-code-final-et-reconstituer-les-mouvements.md)

**Domaines** · gcode, machine, cnc, laser, rotary

## Résultat attendu

Repérer une sortie de course ou une traversée imprévue du brut avant d’envoyer le programme.

## Travail demandé

- Projeter les tracés dans les repères machine et pièce, avec le décalage d’origine, le montage et les limites validées. Contrôler aussi les approches, les liaisons et le retour final.
- Calculer les extrêmes des lignes et des arcs, y compris les points intermédiaires. Comparer profondeur, épaisseur et surcoupe autorisée par opération. Séparer axes linéaires et axe B.
- Renvoyer pour chaque écart la ligne, l’axe, la valeur, la limite, le repère et l’opération. Distinguer une borne dépassée d’une borne inconnue.

## Critères d’acceptation

- [x] Un arc dont les extrémités sont dans la zone mais dont le sommet en sort déclenche un diagnostic à la bonne ligne.
- [x] Une découpe traversante explicitement prévue respecte sa marge autorisée. Une poche accidentellement traversante est signalée, même si l’en-tête annonce des bornes correctes.

## Tests et recette

- Tester une pièce centrée, une origine en coin puis une translation par changement de repère. Vérifier les extrêmes indépendamment de l’en-tête.
- Vérifier une limite exacte, un dépassement de 0,1 mm, un rapide sous la surface et une rotation continue de 360° sans assimiler B à une distance.

## Point de vigilance

Les limites géométriques de la trajectoire ne suffisent pas à exclure une collision du porte-outil. Indiquer clairement la portée du contrôle.

## Points d’entrée

`src/shared/lib/gcodeToolPath.js`, `src/app/constants/coordinate.ts`, `src/app/machines/rectangleWorkSize.js`, `src/server/lib/parseGcodeHeader.js`, `test/`

[Résultats et limites de validation](../validation-01c-02b.md) · [Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
