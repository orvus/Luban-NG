---
name: luban-ui
description: Modifier ou vérifier un écran de Luban NG avec captures réelles avant et après, scénarios de manipulation et contrôles de persistance CNC et laser.
---

# Vérifier une modification visible

1. Lire `src/app/AGENTS.md` et la fiche. Préparer un projet synthétique sans machine connectée, avec un objet sélectionné, un objet verrouillé et une opération visible. Fixer la langue, le profil matériel, la taille de fenêtre et le zoom.
2. Avant modification, lancer l’application locale selon `docs/Development.md` avec `npm run dev` dans un environnement isolé des périphériques. Ouvrir l’écran réel et enregistrer une capture nommée `<ID>-avant.png`. Pour une nouvelle commande, capturer l’emplacement initial. Si le code a déjà changé, utiliser une copie de référence isolée sans écraser les travaux locaux.
3. Appliquer le changement puis reproduire exactement la manipulation et le cadrage dans `<ID>-apres.png`. Examiner les deux images et joindre les preuves au compte rendu. Utiliser les emplacements de preuves prévus par le projet. Ne pas inclure de noms de fichiers personnels ni d’identifiants machine.
4. Vérifier navigation clavier, focus, libellés français, unités, saisie invalide, état vide, fenêtre étroite et absence de chevauchement. Tester annuler, rétablir, sauvegarder et rouvrir. Rejouer dans les deux ateliers si la vue est partagée.
5. Vérifier qu’une modification invalide le parcours concerné, que l’aperçu se recalcule et qu’aucune commande matérielle n’est envoyée. Ajouter un test de logique ciblé et appliquer `luban-verify`.

Si l’interface est inaccessible, consigner le blocage, exécuter les tests indépendants et préciser quelles captures manquent. Ne jamais présenter une maquette comme preuve de l’application.
