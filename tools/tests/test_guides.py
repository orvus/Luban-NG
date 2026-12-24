"""Contrôles des points d’entrée de l’automatisation et des liens de travail."""
import re
from pathlib import Path
import subprocess
import tempfile
import tomllib
import unittest

ROOT = Path(__file__).resolve().parents[2]


class Guides(unittest.TestCase):
    def test_codex_agents_and_claude_profiles(self):
        for role in ("plan", "dev", "review", "cam"):
            name = f"luban-{role}"
            with (ROOT / f".codex/agents/{name}.toml").open("rb") as fp:
                settings = tomllib.load(fp)
            self.assertEqual(settings["name"], name)
            self.assertTrue(settings["description"].strip())
            self.assertIn("AGENTS.md", settings["developer_instructions"])
            claude = (ROOT / f".claude/agents/{name}.md").read_text(encoding="utf-8")
            self.assertIn(f"name: {name}\n", claude.split("---")[1])

    def test_skill_names(self):
        for topic in ("gcode", "ui", "debug", "verify", "review"):
            name = f"luban-{topic}"
            text = (ROOT / f".agents/skills/{name}/SKILL.md").read_text(encoding="utf-8")
            self.assertTrue(text.startswith("---\n"))
            self.assertIn(f"name: {name}\n", text.split("---")[1])
            self.assertIn("description: ", text.split("---")[1])

    def test_working_links(self):
        guides = [ROOT / f for f in ("AGENTS.md", "README.md", "CONTRIBUTING.md", "CLAUDE.md",
                                    "ARCHITECTURE.md", "README_AGENTFLOW_FR.md", "docs/plan-developpement.md",
                                    "docs/validation-machine.md")]
        guides.extend((ROOT / "docs/tasks").glob("*.md"))
        guides.extend((ROOT / "docs/agentflow").glob("*.md"))
        for guide in guides:
            for href in re.findall(r"\]\(([^ )]+)\)", guide.read_text(encoding="utf-8")):
                if href.startswith(("http://", "https://", "#")):
                    continue
                target = (guide.parent / href.split("#")[0]).resolve()
                self.assertTrue(target.is_relative_to(ROOT) and target.exists(), (guide, href))

    def test_missing_prerequisites_stop_before_application_tests(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "scripts").mkdir()
            script = root / "scripts/verify.sh"
            script.write_bytes((ROOT / "scripts/verify.sh").read_bytes())
            for mode in ("prerequisites", "full"):
                proc = subprocess.run(["bash", str(script), mode], cwd=root,
                                      text=True, capture_output=True, timeout=10)
                self.assertEqual(proc.returncode, 3, proc.stderr)
                self.assertIn("luban-print-settings", proc.stderr)


if __name__ == "__main__":
    unittest.main()
