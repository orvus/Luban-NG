"""Recette sans réseau, sans Codex réel et sans matériel, avec un dépôt jetable."""
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest


BACKLOG = """
def load_tasks():
    return {i: dict(id=i, title="Fiche " + i, status=status, deps=deps,
                    tags=["test", "ui"], file=i + ".md")
            for i, status, deps in [("00A", "todo", []), ("00B", "todo", ["00A"]),
                                     ("00C", "blocked", []), ("00D", "done", [])]}


def plan(tasks, ids):
    result = []
    def visit(i):
        if i not in tasks:
            raise ValueError("ID inconnu")
        if i in result or tasks[i]["status"] == "done":
            return
        for d in tasks[i]["deps"]:
            visit(d)
        result.append(i)
    for i in ids:
        visit(i)
    return result
"""

FAKE_CODEX = """#!/usr/bin/env python3
import json
import os
from pathlib import Path
import sys
args = sys.argv[1:]
assert args[0] == "exec"
if "--help" in args:
    print("--sandbox --output-schema --output-last-message --ephemeral")
    sys.exit(0)
assert args[-1] == "-" and "--ephemeral" in args
prompt = sys.stdin.read()
assert "aucun commit" in prompt
assert "docs/agentflow/contracts.json" in prompt
assert "docs/agentflow/revue.md" in prompt
assert "captures avant/après" in prompt
tid = prompt.split("Fiche ")[1].split()[0]
assert "Contenu original " + tid in prompt
mode = args[args.index("--sandbox") + 1]
with open(os.environ["TRACE"], "a") as f:
    print(tid, mode, file=f)
scenario = os.environ.get("SCENARIO")
if mode == "workspace-write":
    path = Path(".env.local" if scenario == "secret" else tid + ".txt")
    path.write_text("test")
    if scenario == "tamper":
        Path("scripts/verify.sh").write_text("exit 0")
    if scenario == "next":
        Path("00B.md").write_text("Fiche réduite")
    if scenario == "current":
        Path("00A.md").write_text("Fiche réduite")
    if scenario == "unselected":
        Path("00D.md").write_text("Fiche terminée remplacée")
    if scenario == "index":
        Path("docs/tasks/README.md").write_text("Index remplacé")
    if scenario == "new_task":
        Path("docs/tasks/99x-surprise.md").write_text("Ajout")
    if scenario == "new_test":
        Path("tools/tests/extra.py").write_text("Ajout")
    if scenario == "remove_test":
        Path("tools/tests/test_backlog.py").unlink()
    if scenario == "modify_test":
        Path("tools/tests/test_backlog.py").write_text("Remplacement")
    if scenario == "ignored_secret":
        Path("local").mkdir()
        Path("local/.env.local").write_text("NE_PAS_AFFICHER")
    if scenario == "fail":
        sys.exit(3)
else:
    assert mode == "read-only"
    schema = json.loads(Path(args[args.index("--output-schema") + 1]).read_text())
    assert schema["additionalProperties"] is False
    dest = Path(args[args.index("--output-last-message") + 1])
    v = {"verdict": "approved", "findings": []}
    if scenario == "changes" and "-0-" in dest.name:
        v = {"verdict": "changes_requested", "findings": ["Corriger le test."]}
    if scenario == "blocked":
        v = {"verdict": "blocked", "findings": ["Donnée absente."]}
    if scenario == "invalid":
        v["findings"] = ["Erreur encore présente"]
    dest.write_text("?" if scenario == "broken" else json.dumps(v))
"""

VERIFY = """
set -eu
echo "$1" >> "$TRACE"
if [ "$1" = prerequisites ]; then
    if [ "$SCENARIO" = missing ]; then exit 3; fi
    if [ "$SCENARIO" = disappear ] && [ -f 00A.txt ]; then exit 3; fi
    exit 0
fi
if [ "$1" = full ] && [ "$SCENARIO" = fullmissing ]; then exit 3; fi
if [ "$SCENARIO" = alwaysfail ]; then exit 1; fi
if [ "$SCENARIO" = once ] && [ ! -e attempt ]; then touch attempt; exit 1; fi
"""


class AgentFlowTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        base = Path(temp.name)
        self.root = base / "repo"
        self.root.mkdir()
        self.trace = base / "trace"
        self.env = dict(os.environ, PATH=str(base) + os.pathsep + os.environ["PATH"],
                        TRACE=str(self.trace), PYTHONDONTWRITEBYTECODE="1",
                        GIT_CONFIG_GLOBAL=os.devnull, GIT_CONFIG_NOSYSTEM="1")
        for key in ("GIT_DIR", "GIT_WORK_TREE", "GIT_INDEX_FILE", "GIT_COMMON_DIR",
                    "GIT_OBJECT_DIRECTORY", "GIT_ALTERNATE_OBJECT_DIRECTORIES"):
            self.env.pop(key, None)
        codex = base / "codex"
        codex.write_text(FAKE_CODEX)
        codex.chmod(0o755)
        (self.root / "tools").mkdir()
        (self.root / "scripts").mkdir()
        shutil.copy(Path(__file__).resolve().parents[1] / "agentflow.py", self.root / "tools")
        (self.root / "tools/backlog.py").write_text(BACKLOG)
        (self.root / "scripts/verify.sh").write_text(VERIFY)
        (self.root / ".gitignore").write_text(".agentflow/\n.env.*\nlocal/\nnode_modules/\ndist/\n")
        (self.root / "docs/tasks").mkdir(parents=True)
        (self.root / "docs/tasks/README.md").write_text("Catalogue")
        (self.root / "tools/tests").mkdir()
        (self.root / "tools/tests/test_backlog.py").write_text("# Test témoin")
        for i in "ABCD":
            (self.root / f"00{i}.md").write_text(f"Contenu original 00{i}")
        self.git("init", "-q", "-b", "feature")
        self.git("add", ".")
        self.git("-c", "user.name=Test", "-c", "user.email=test@example.invalid",
                 "commit", "-qm", "Base de test")

    def git(self, *args):
        return subprocess.check_output(["git", *args], cwd=self.root, env=self.env, text=True)

    def cli(self, *args, scenario="", success=True):
        p = subprocess.run([sys.executable, "-B", "tools/agentflow.py", *args],
                           cwd=self.root, capture_output=True, text=True, timeout=15,
                           env=dict(self.env, SCENARIO=scenario))
        self.assertEqual(p.returncode, 0 if success else 1, p.stdout + p.stderr)
        self.assertNotIn("Traceback", p.stderr)
        return p.stdout + p.stderr

    def calls(self, include_prerequisites=False):
        lines = self.trace.read_text().splitlines() if self.trace.exists() else []
        return [s for s in lines if include_prerequisites or s != "prerequisites"]

    def summary(self):
        path, = (self.root / ".agentflow").glob("*/summary.json")
        return json.loads(path.read_text())

    def test_preflight_and_planning_never_invoke_model(self):
        self.cli("--preflight")
        self.assertEqual(self.calls(True), ["prerequisites"])
        self.assertIn("00A → 00B", self.cli("--queue", "00B", "--dry-run"))
        self.assertEqual(self.calls(True), ["prerequisites"])
        self.cli("00D")
        self.cli("00B", success=False)
        self.cli("00C", success=False)
        self.cli("99X", success=False)
        self.assertEqual(self.calls(), [])
        self.assertFalse((self.root / ".agentflow").exists())

    def test_queue_keeps_git_head_and_index(self):
        head = self.git("rev-parse", "HEAD")
        self.cli("--queue", "00A", "00B", "--core-first", "--verbose")
        self.assertEqual(self.calls(), [step for tid in ("00A", "00B") for step in
                                       (tid + " workspace-write", "core", "full", tid + " read-only")])
        self.assertEqual(self.git("rev-parse", "HEAD"), head)
        self.assertEqual(self.git("diff", "--cached"), "")
        self.assertEqual(self.summary()["status"], "approved")

    def test_dependencies_opt_in(self):
        self.cli("00B", "--with-deps")
        self.assertEqual([x["id"] for x in self.summary()["tasks"]], ["00A", "00B"])

    def test_verification_failure_retries_before_review(self):
        self.cli("00A", scenario="once")
        self.assertEqual(self.calls(), ["00A workspace-write", "full", "00A workspace-write",
                                       "full", "00A read-only"])

    def test_review_requires_new_full_check(self):
        self.cli("00A", scenario="changes")
        self.assertEqual(self.calls(True), ["prerequisites", "00A workspace-write", "full",
                                            "prerequisites", "00A read-only"] * 2)
        self.assertEqual(self.summary()["tasks"][0]["repairs"], 1)

    def test_retry_limit_stops_queue(self):
        self.cli("--queue", "00A", "00B", "--max-repairs", "1", success=False, scenario="alwaysfail")
        self.assertEqual(self.calls(), ["00A workspace-write", "full"] * 2)
        self.assertEqual([t["status"] for t in self.summary()["tasks"]], ["stopped", "pending"])

    def test_review_fails_closed(self):
        for scenario in ("invalid", "broken", "blocked"):
            with self.subTest(scenario=scenario):
                self.cli("00A", "--allow-dirty", scenario=scenario, success=False)
        self.assertEqual(self.calls(), ["00A workspace-write", "full", "00A read-only"] * 3)

    def test_branches_and_dirty_tree(self):
        for branch in ("main", "master"):
            self.git("branch", "-m", branch)
            self.cli("00A", "--allow-dirty", success=False)
        self.git("branch", "-m", "feature")
        (self.root / "draft.txt").write_text("en cours")
        self.cli("00A", success=False)
        self.assertEqual(self.calls(), [])
        self.cli("00A", "--allow-dirty")
        self.assertEqual((self.root / "draft.txt").read_text(), "en cours")

    def test_sensitive_paths_always_stop(self):
        self.cli("00A", success=False, scenario="secret")
        self.cli("00A", "--allow-dirty", success=False)
        self.assertEqual(self.calls(), ["00A workspace-write"])
        self.assertEqual(self.summary()["status"], "stopped")

    def test_model_failure_never_runs_verify(self):
        self.cli("00A", success=False, scenario="fail")
        self.assertEqual(self.calls(), ["00A workspace-write"])

    def test_verifier_cannot_be_replaced(self):
        result = self.cli("00A", success=False, scenario="tamper")
        self.assertIn("scripts/verify.sh", result)
        self.assertEqual(self.calls(), ["00A workspace-write"])

    def test_current_task_is_immutable(self):
        result = self.cli("00A", success=False, scenario="current")
        self.assertIn("00A.md", result)
        self.assertEqual(self.calls(), ["00A workspace-write"])

    def test_other_planned_tasks_are_protected_from_start(self):
        result = self.cli("--queue", "00A", "00B", success=False, scenario="next")
        self.assertIn("00B.md", result)
        self.assertEqual(self.calls(), ["00A workspace-write"])
        self.assertIn("00B.md", self.summary()["sha256"])

    def test_prerequisites_fail_before_any_model_call(self):
        self.cli("00A", "--dry-run", scenario="missing")
        self.assertEqual(self.calls(True), [])
        for action in ("--preflight", "00A"):
            result = self.cli(action, scenario="missing", success=False)
            self.assertIn("Dépendances absentes", result)
        self.assertEqual(self.calls(True), ["prerequisites", "prerequisites"])

    def test_missing_dependencies_during_full_skip_repair(self):
        self.cli("00A", scenario="fullmissing", success=False)
        self.assertEqual(self.calls(True), ["prerequisites", "00A workspace-write", "full"])
        self.assertEqual(self.summary()["tasks"][0]["repairs"], 0)

    def test_prerequisites_checked_again_before_review(self):
        self.cli("00A", scenario="disappear", success=False)
        self.assertEqual(self.calls(True), ["prerequisites", "00A workspace-write", "full",
                                            "prerequisites"])

    def test_whole_catalogue_and_automation_tests_are_protected(self):
        for scenario, name in [("unselected", "00D.md"), ("index", "docs/tasks/README.md"),
                               ("new_task", "docs/tasks/99x-surprise.md"),
                               ("new_test", "tools/tests/extra.py"),
                               ("remove_test", "tools/tests/test_backlog.py"),
                               ("modify_test", "tools/tests/test_backlog.py")]:
            with self.subTest(scenario=scenario):
                result = self.cli("00A", scenario=scenario, success=False)
                self.assertIn(name, result)
                self.assertEqual(self.calls(), ["00A workspace-write"])
                self.trace.unlink()
                (self.root / "00A.txt").unlink()
                if scenario.startswith("new_"):
                    (self.root / name).unlink()
                else:
                    self.git("restore", "--", name)

    def test_existing_ignored_secret_blocks_even_with_dirty_override(self):
        (self.root / ".env.local").write_text("NE_PAS_AFFICHER")
        self.assertEqual(self.git("status", "--porcelain"), "")
        result = self.cli("00A", "--allow-dirty", success=False)
        self.assertIn("sensible", result)
        self.assertNotIn("NE_PAS_AFFICHER", result)
        self.assertEqual(self.calls(True), [])

    def test_ignored_secret_added_in_ignored_directory_stops_before_tests(self):
        result = self.cli("00A", scenario="ignored_secret", success=False)
        self.assertIn("sensible", result)
        self.assertNotIn("NE_PAS_AFFICHER", result)
        self.assertEqual(self.calls(True), ["prerequisites", "00A workspace-write"])

    def test_generated_directories_are_not_scanned_for_secrets(self):
        for folder in ("node_modules/example", "dist"):
            directory = self.root / folder
            directory.mkdir(parents=True)
            (directory / ".env.local").write_text("simulé")
        self.cli("--preflight")
        self.assertEqual(self.calls(True), ["prerequisites"])


if __name__ == "__main__":
    unittest.main()
