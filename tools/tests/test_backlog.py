"""Tester les fiches réelles puis des mutations dans un répertoire isolé."""
from pathlib import Path
import shutil
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools"))
from backlog import LOTS, load_tasks, plan, render


class Catalogue(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tasks = load_tasks()

    def test_all_lots_are_indexed(self):
        self.assertEqual({t[:2] for t in self.tasks}, {f"{i:02}" for i in range(len(LOTS))})
        self.assertEqual(render(self.tasks), (ROOT / "docs/tasks/README.md").read_text(encoding="utf-8"))

    def test_dependency_order_for_every_task(self):
        order = plan(self.tasks, list(reversed(self.tasks)))
        self.assertEqual(len(set(order)), len(order))
        self.assertEqual(set(order), {i for i, t in self.tasks.items() if t["status"] != "done"})
        for i, tid in enumerate(order):
            for dep in self.tasks[tid]["deps"]:
                if self.tasks[dep]["status"] != "done":
                    self.assertIn(dep, order[:i])

    def test_dependencies_shared_between_targets(self):
        items = {"a": dict(deps=[], status="done"), "b": dict(deps=["a"], status="todo"),
                 "c": dict(deps=["b"], status="todo"), "d": dict(deps=["b"], status="blocked")}
        self.assertEqual(plan(items, ["d", "c"]), ["b", "d", "c"])
        self.assertEqual(plan(items, ["a"]), [])

    def test_invalid_requests(self):
        for req in ([], ["99Z"], ["00A", "00A"]):
            with self.subTest(req=req), self.assertRaises(ValueError):
                plan(self.tasks, req)

    def test_cycle_even_after_completion(self):
        tasks = {i: dict(status="done", deps=[j]) for i, j in [("A", "B"), ("B", "A")]}
        with self.assertRaisesRegex(ValueError, "Cycle"):
            plan(tasks, ["A"])

    def test_invalid_markdown(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            for tid in ("00A", "00B"):
                path = Path(self.tasks[tid]["file"])
                (root / path.parent).mkdir(parents=True, exist_ok=True)
                shutil.copy(ROOT / path, root / path)
            shutil.copytree(ROOT / "docs/agentflow", root / "docs/agentflow")
            load_tasks(root)
            b = root / self.tasks["00B"]["file"]
            content = b.read_text(encoding="utf-8")
            for before, after in [("**Statut**", "**Autre**"), ("[00A]", "[99B]"),
                                  ("(00a-", "(00a-wrong-"), ("## Tests et recette", ""),
                                  ("**Domaines** · ", "**Domaines** · inconnu, ")]:
                with self.subTest(mutation=before), self.assertRaises(ValueError):
                    b.write_text(content.replace(before, after), encoding="utf-8")
                    load_tasks(root)

    def test_cli_with_real_backlog(self):
        import subprocess
        target = next((tid for tid, t in self.tasks.items() if t["status"] != "done"), "00A")
        run = subprocess.run([sys.executable, "tools/agentflow.py", "--queue", target, "--dry-run"],
                             cwd=ROOT, capture_output=True, text=True, timeout=15)
        self.assertEqual(run.returncode, 0, run.stderr)


if __name__ == "__main__":
    unittest.main()
