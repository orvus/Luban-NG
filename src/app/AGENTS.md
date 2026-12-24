# Interface CNC et laser

Lire les consignes à la racine et la fiche de tâche. Les chemins ci-dessous sont relatifs à `src/app/`.

- Partir de la page dans `ui/pages/`, suivre les actions de `flux/editor/`, `flux/cnc/` ou `flux/laser/` jusqu’aux modèles et à `toolpaths/`. Partager dans `CncLaserShared` les comportements réellement communs.
- Séparer les valeurs saisies, les valeurs appliquées et les unités affichées. Conserver la précision du modèle. Utiliser les traductions existantes et décrire la conséquence d’une erreur près du champ.
- Regrouper chaque modification en une action annulable. Invalider les parcours et le G-code concernés. Ignorer tout calcul tardif portant sur une ancienne révision. Préserver visibilité, verrouillage et ordre à la réouverture.
- Garder les calculs lourds hors du fil de rendu. Une prévisualisation, une sélection ou une ouverture de projet ne doit pas transmettre de commande à la machine.

## Preuves attendues

Appliquer `luban-ui` pour tout changement visible. Capturer l’interface réelle avant et après avec le même projet de démonstration, cadrage et zoom. Vérifier au clavier, en fenêtre étroite, après annulation puis réouverture. Si le composant est partagé, contrôler les deux ateliers. Indiquer précisément tout scénario non vérifié.
