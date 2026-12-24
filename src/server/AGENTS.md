# Calculs et communication machine

Les chemins ci-dessous sont relatifs à `src/server/`. Lire aussi les consignes à la racine.

- Suivre la demande de `services/task-manager/workers/generateToolPath.ts` à `generateGcode.js`. Identifier le générateur réellement appelé, y compris les dépendances externes. Garder les conversions d’unités et de repères explicites.
- Contrôler le profil, les nombres finis, les limites connues et la présence des paramètres avant de générer. En cas d’annulation ou d’échec, écarter les sorties partielles et signaler l’opération concernée. Préserver les fichiers antérieurs valides.
- Isoler les échanges physiques dans `services/machine/` et les contrôleurs existants. Préserver les contrats Marlin, SACP et HTTP. Distinguer une information inconnue d’un état arrêté. Éviter la répétition automatique d’une commande de mouvement après une perte de liaison.
- Pour la Snapmaker 2.0, ne pas déduire une pause CNC fiable de `M600`. Vérifier les changements de fraise, l’arrêt de broche ou du laser, les dégagements Z et les limites de l’axe B sur les fichiers émis.

## Vérification hors machine

Utiliser un canal simulé en mémoire, sans découverte réseau ni ouverture de port série. Rejouer réussite, refus, perte de liaison et réponse tardive. Pour tout changement de trajectoire, appliquer `luban-gcode` et comparer les mouvements interprétés à des cotes connues.
