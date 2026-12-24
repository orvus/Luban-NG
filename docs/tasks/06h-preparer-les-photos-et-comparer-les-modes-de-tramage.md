# 06H — Préparer les photos et comparer les modes de tramage

**Statut** · todo

**Priorité** · P1

**Prérequis** · [05C](05c-associer-les-reglages-a-la-machine-au-materiau-et-a-loutil.md), [05G](05g-archiver-les-essais-et-reutiliser-un-resultat-valide.md)

**Domaines** · laser, ui, perf

## Résultat attendu

Prévoir le contraste probable d’une gravure sur la matière choisie et comparer plusieurs rendus sur le même détail.

## Travail demandé

- Garder l’image source intacte. Rendre réglables cadrage, luminosité, contraste, gamma, netteté, inversion, transparence, résolution et taille physique.
- Comparer sur une zone commune niveaux de gris, seuil, trame ordonnée et diffusion d’erreur avec les algorithmes existants et des variantes telles que Floyd–Steinberg et Jarvis.
- Calculer un aperçu adapté à la teinte et aux essais mesurés du matériau. Identifier clairement un aperçu générique quand aucune courbe de réponse n’est disponible.

## Critères d’acceptation

- [ ] Un PNG transparent ne crée aucun point de gravure dans les zones entièrement transparentes, même après inversion. Le choix de résolution conserve la taille physique.
- [ ] La prévisualisation et la génération utilisent le même traitement. Deux profils avec des courbes de réponse différentes donnent des rendus distincts pour une même image.

## Tests et recette

- Comparer un dégradé et une mire de détail sous plusieurs tramages à taille constante puis vérifier les motifs générés.
- Tester une image avec transparence partielle, un matériau sans mesure et une image volumineuse. Vérifier l’annulation du traitement et la restauration de l’original.

## Point de vigilance

La texture et la réponse réelle du bois varient. Présenter le rendu comme une estimation et garder les réglages de puissance indépendants de la couleur du fond.

## Points d’entrée

`src/app/ui/widgets/LaserParams/config/`, `src/server/lib/ProcessMode/process-image.js`, `src/server/services/task-manager/workers/processImage.js`, `src/app/ui/widgets/LaserVisualizer/`, `src/app/flux/laser/`

[Catalogue](README.md) · [Contrats de vérification](../agentflow/contracts.json) · [Méthode de revue](../agentflow/revue.md)
