---
name: luban-review
description: Examiner un changement ou une branche de Luban NG pour détecter les régressions CNC, laser et rotatives, les pertes de données et les écarts aux critères de recette.
---

# Relire une modification

1. Identifier la base demandée et les fichiers concernés. Lire la fiche, les `AGENTS.md` applicables et les appelants. Inclure les modifications locales dans le périmètre si elles font partie de la demande. Pour une simple revue, garder le code intact.
2. Relier chaque critère d’acceptation à une preuve. Suivre un cas depuis le projet enregistré jusqu’à l’export puis à la relecture. Comparer les états avant et après annulation, changement de tête ou rechargement.
3. Examiner en priorité les erreurs d’unité ou d’origine, les trajectoires hors limites, l’émission laser pendant les déplacements à vide, les changements de fraise, l’enroulement de B et les parcours périmés encore exportables. Vérifier aussi les contrôles d’erreur et les tests.
4. Confirmer chaque anomalie par un scénario minimal ou un chemin de code démontrable. Utiliser uniquement des fichiers locaux et des transports simulés. Séparer les questions nécessitant une mesure physique.

Présenter les constats par gravité décroissante. Pour chacun, donner le fichier et la ligne, le déclencheur, l’impact concret et le contrôle de non-régression proposé. Si aucun défaut n’est démontré, le dire et préciser les angles morts. Éviter les remarques de préférence sans incidence sur le comportement.
