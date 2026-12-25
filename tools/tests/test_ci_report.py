import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[2]


class ReportTest(unittest.TestCase):
    def exercise(self, source, status):
        with tempfile.TemporaryDirectory() as work:
            folder = Path(work)
            summary = folder / "summary"
            run = subprocess.run([sys.executable, str(ROOT / "scripts/ci_report.py"), "demo",
                                  sys.executable, "-c", source], cwd=work, capture_output=True,
                                 env=dict(os.environ, GITHUB_STEP_SUMMARY=str(summary)))
            self.assertEqual(run.returncode, status, run.stderr)
            logs = folder / ".luban-ng/ci/logs"
            row = json.loads((logs / "demo.json").read_text(encoding="utf-8"))
            self.assertEqual(row["exit"], status)
            self.assertIn("python", row)
            self.assertIn("command", row)
            self.assertGreaterEqual(row["seconds"], 0)
            self.assertTrue((logs / "demo.log").is_file())
            self.assertNotIn("<tag>", summary.read_text(encoding="utf-8"))
            return row["failure"]

    def test_first_error_and_exit(self):
        self.assertEqual(self.exercise("print('not ok 3 <tag>');print('Error: later');exit(17)", 17),
                         "not ok 3 <tag>")

    def test_success(self):
        self.assertFalse(self.exercise("print('0 errors')", 0))
