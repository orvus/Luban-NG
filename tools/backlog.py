#!/usr/bin/env python3
"""Lire les fiches Markdown, vérifier leurs liens et ordonner les prérequis."""
from __future__ import annotations

import argparse
import json
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
LOTS = (
    "Installation, tests et distribution", "Compatibilité Snapmaker 2.0",
    "Contrôle du G-code", "Calques, opérations et historique",
    "Dessin, import et imbrication", "Matériaux, fraises et essais",
    "Laser 10 W", "Fraisage 200 W", "Simulation et collisions",
    "Module rotatif", "Stratégies avancées et STEP",
    "Projets hybrides CNC et laser", "Générateurs paramétriques",
    "Interface et performances",
)
STATES = {"todo": "À faire", "active": "En cours", "review": "En revue",
          "blocked": "Bloquée", "done": "Terminée"}
TAGS = set("cnc laser rotary gcode machine ui infra perf hybrid import data test docs".split())
LINK = re.compile(r"\[([0-9]{2}[A-Z])\]\(([-a-z0-9]+\.md)\)")


def contracts(root=ROOT):
    data = json.loads((root / "docs/agentflow/contracts.json").read_text(encoding="utf-8"))
    seen, covered = set(), set()
    if data["version"] != 1:
        raise ValueError("Version de contrats inconnue")
    for item in data["contracts"]:
        cid = item["id"]
        if not re.fullmatch("[a-z0-9-]+", cid) or cid in seen:
            raise ValueError(f"Identifiant de contrat incorrect ou en double — {cid}")
        for key in ("tags", "checks", "evidence"):
            entries = item[key]
            if not isinstance(entries, list) or not entries or not all(
                    isinstance(s, str) and s.strip() for s in entries):
                raise ValueError(f"{cid} — champ {key} incomplet")
        seen.add(cid)
        covered.update(item["tags"])
    if covered != TAGS:
        raise ValueError(f"Contrats à revoir — {sorted(covered ^ TAGS)}")
    return data["contracts"]


def plan(tasks, ids):
    """Ordre stable selon le choix initial, chaque dépendance une seule fois."""
    order, seen, stack = [], set(), []
    if not ids or len(ids) != len(set(ids)):
        raise ValueError("File vide ou identifiant demandé en double")

    def visit(tid):
        if tid not in tasks:
            raise ValueError("Fiche absente — " + " → ".join(stack + [tid]))
        if tid in stack:
            raise ValueError("Cycle — " + " → ".join(stack + [tid]))
        if tid in seen:
            return
        stack.append(tid)
        for dep in tasks[tid]["deps"]:
            visit(dep)
        stack.pop()
        seen.add(tid)
        if tasks[tid]["status"] != "done":
            order.append(tid)

    for tid in ids:
        visit(tid)
    return order


def load_tasks(root=ROOT):
    tasks, links = {}, {}
    contracts(root)
    for path in sorted((root / "docs/tasks").glob("*.md")):
        if path.name == "README.md":
            continue
        if path.is_symlink() or not path.resolve().is_relative_to(root.resolve()):
            raise ValueError(f"Chemin de fiche interdit — {path}")
        body = path.read_text(encoding="utf-8")
        header = re.fullmatch(r"# ([0-9]{2}[A-Z]) — (.+)", body.partition("\n")[0])
        if not header:
            raise ValueError(f"Titre absent ou incorrect — {path.name}")
        tid, title = header.groups()
        if (tid in tasks or not re.fullmatch(tid.lower() + r"-[a-z0-9-]+\.md", path.name)
                or int(tid[:2]) >= len(LOTS) or "|" in title or not title.strip()):
            raise ValueError(f"Fiche ambiguë ou mal nommée — {path.name}")

        def field(name):
            values = re.findall(r"^\*\*" + name + r"\*\* · (.+)$", body, re.M)
            if len(values) != 1:
                raise ValueError(f"{tid} — champ {name} absent ou dupliqué")
            return values[0].strip()

        status, priority = field("Statut"), field("Priorité")
        if status not in STATES or priority not in {"P0", "P1", "P2"}:
            raise ValueError(f"{tid} — statut ou priorité incorrects")
        deps, tags = field("Prérequis"), field("Domaines").split(", ")
        refs = LINK.findall(deps)
        if (deps != "Aucun" and deps != ", ".join(f"[{d}]({p})" for d, p in refs)
                or not deps or len(set(d for d, _ in refs)) != len(refs)):
            raise ValueError(f"{tid} — liens de prérequis incorrects")
        if not set(tags) <= TAGS or len(set(tags)) != len(tags):
            raise ValueError(f"{tid} — domaines inconnus ou répétés")
        parts = re.split(r"^## (.+)$", body, flags=re.M)
        sections = dict(zip(parts[1::2], parts[2::2]))
        for label in ("Résultat attendu", "Travail demandé", "Critères d’acceptation",
                      "Tests et recette", "Point de vigilance", "Points d’entrée"):
            section = sections.get(label, "").strip()
            if not section or parts[1::2].count(label) != 1:
                raise ValueError(f"{tid} — section {label} incomplète")
            if label in ("Critères d’acceptation", "Tests et recette", "Travail demandé"):
                pattern = r"^- \[[xX ]\] \S" if label == "Critères d’acceptation" else r"^- \S"
                if len(re.findall(pattern, section, re.M)) < 2:
                    raise ValueError(f"{tid} — au moins deux éléments dans {label}")
        if status == "done" and "- [ ]" in sections["Critères d’acceptation"]:
            raise ValueError(f"{tid} — critères encore ouverts")
        links[tid] = refs
        tasks[tid] = dict(id=tid, title=title, file=path.relative_to(root).as_posix(),
                          priority=priority, status=status, deps=[d for d, _ in refs], tags=tags)
    plan(tasks, list(tasks))
    for tid, refs in links.items():
        for dep, name in refs:
            if name != Path(tasks[dep]["file"]).name:
                raise ValueError(f"{tid} — lien obsolète vers {dep}")
            if tasks[tid]["status"] == "done" and tasks[dep]["status"] != "done":
                raise ValueError(f"{tid} — prérequis non terminé {dep}")
    return tasks


def render(tasks):
    def link(tid):
        return f'[{tid}]({Path(tasks[tid]["file"]).name})'

    rows = ["# Luban NG · Catalogue des tâches", "",
            f"{len(tasks)} fiches dans {len(LOTS)} lots. Les fiches sont la source de référence. "
            "Ce catalogue est généré par `python3 tools/backlog.py index`.", "",
            "[Plan et jalons](../plan-developpement.md) · [Guide AgentFlow](../../README_AGENTFLOW_FR.md)"
            " · [Revue](../agentflow/revue.md) · [Validation machine](../validation-machine.md)", "",
            "P0 couvre les fondations et contrôles prioritaires. P1 couvre les fonctions de fabrication. "
            "P2 regroupe les extensions et l’ergonomie. Les prérequis déterminent l’ordre effectif.", "",
            "| Lot | Domaine | Terminées |", "| --- | --- | --- |"]
    blocks = []
    for lot, name in enumerate(LOTS):
        code = f"{lot:02}"
        group = [t for t in tasks.values() if t["id"].startswith(code)]
        done = sum(t["status"] == "done" for t in group)
        rows.append(f"| [{code}](#lot-{code}) | {name} | {done} / {len(group)} |")
        blocks.extend(["", f'<a id="lot-{code}"></a>', "", f"## {code} · {name}", "",
                       "| ID | Tâche | Priorité | État | Prérequis |", "| --- | --- | --- | --- | --- |"])
        for task in group:
            deps = ", ".join(map(link, task["deps"])) or "—"
            blocks.append(f"| {link(task['id'])} | {task['title']} | {task['priority']} | "
                          f"{STATES[task['status']]} | {deps} |")
    return "\n".join(rows + blocks) + "\n"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=["check", "index", "plan", "ready", "contracts"])
    parser.add_argument("ids", nargs="*", type=str.upper)
    args = parser.parse_args()
    tasks = load_tasks()
    if args.action in ("plan", "contracts"):
        order = plan(tasks, args.ids)
        if args.action == "plan":
            print(" → ".join(order) or "Aucune tâche restante")
        else:
            tags = {tag for tid in args.ids for tag in tasks[tid]["tags"]}
            print(json.dumps([c for c in contracts() if tags.intersection(c["tags"])],
                             indent=2, ensure_ascii=False))
        return
    if args.ids:
        parser.error("Identifiants acceptés uniquement pour plan et contracts.")
    if args.action == "ready":
        for task in tasks.values():
            if task["status"] == "todo" and all(tasks[d]["status"] == "done" for d in task["deps"]):
                print(task["id"], task["title"])
        return
    out = ROOT / "docs/tasks/README.md"
    if args.action == "index":
        out.write_text(render(tasks), encoding="utf-8", newline="\n")
    elif not out.exists() or out.read_text(encoding="utf-8") != render(tasks):
        raise ValueError("Régénérer le catalogue avec python3 tools/backlog.py index")
    print(f"{len(tasks)} fiches · {len(contracts())} contrats · dépendances valides")


if __name__ == "__main__":
    try:
        main()
    except (ValueError, KeyError, TypeError, OSError) as exc:
        sys.exit(f"Catalogue invalide — {exc}")
