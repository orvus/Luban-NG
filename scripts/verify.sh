#!/usr/bin/env bash
# Les tests de l’application s’exécutent sur l’hôte. Utiliser une copie de
# confiance isolée, sans matériel. Ce script n’installe aucune dépendance.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
case "${1:-core}" in
    core|full|prerequisites) mode="${1:-core}" ;;
    *) echo "Usage: bash scripts/verify.sh [core|prerequisites|full]" >&2; exit 2 ;;
esac
export PYTHONDONTWRITEBYTECODE=1
python3 -c 'import sys; sys.exit("Python 3.11+ requis" if sys.version_info < (3, 11) else 0)'
if [[ "$mode" != core ]]; then
    missing=0
    for cmd in node npm; do
        if ! command -v "$cmd" >/dev/null; then
            echo "Commande manquante — $cmd" >&2
            missing=1
        fi
    done
    for item in packages/luban-print-settings/package.json packages/luban-print-settings-docs/.git \
        resources/luban-case-library/.git node_modules/.bin/tape node_modules/.bin/eslint node_modules/.bin/stylint; do
        if [[ ! -e "$item" ]]; then
            echo "Composant manquant — $item" >&2
            missing=1
        fi
    done
    if (( missing )); then
        echo "Préparer les sous-modules et les dépendances selon docs/Development.md." >&2
        exit 3
    fi
    echo "Prérequis locaux présents."
    if [[ "$mode" == prerequisites ]]; then exit 0; fi
fi
python3 tools/backlog.py check
python3 -m unittest discover -s tools/tests -p 'test_*.py' -v
if [[ "$mode" == full ]]; then
    npm run build:platform
    npm test
    npm run lint
fi
printf 'Contrôles %s réussis. Aucun essai physique.\n' "$mode"
