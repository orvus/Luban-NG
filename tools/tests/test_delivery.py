"""Delivery and upstream evidence checks without npm, a network or an extra checkout."""
import importlib.util
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
import zipfile

ROOT = Path(__file__).resolve().parents[2]
SPEC = importlib.util.spec_from_file_location("delivery", ROOT / "scripts/delivery.py")
delivery = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(delivery)


class DeliveryTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name).resolve()
        self.out = self.root / "out"
        self.out.mkdir()

    def lock(self, *locations):
        packages = {key: {"version": "1.0.0", "resolved": "https://example.invalid/a.tgz"}
                    for key in locations}
        (self.root / "package-lock.json").write_text(json.dumps({"packages": packages}))

    def test_inventory(self):
        paths = ["node_modules/@scope/lib", "node_modules/b", "node_modules/c"]
        self.lock(*paths)
        for folder in paths[:2]:
            dependency = self.root / folder
            dependency.mkdir(parents=True)
            (dependency / "package.json").write_text('{"name":"test","license":"ISC"}')
        for name in ("LICENCE.txt", "NOTICE", "private.conf"):
            (self.root / paths[0] / name).write_text(name)
        rows = delivery.inventory(self.root, self.out)
        self.assertEqual([x["status"] for x in rows], ["documented", "review", "absent"])
        with zipfile.ZipFile(self.out / "notices.zip") as notices:
            self.assertEqual(notices.namelist(), [paths[0] + "/LICENCE.txt", paths[0] + "/NOTICE"])
            self.assertEqual(notices.read(notices.namelist()[0]), b"LICENCE.txt")

    def test_invalid_location(self):
        self.lock("node_modules/../../elsewhere")
        with self.assertRaises(ValueError):
            delivery.inventory(self.root, self.out)

    def test_prepare_only_removes_test_build_resources(self):
        app = self.root / "dist/Luban"
        (app / "src").mkdir(parents=True)
        (app / "src/main.js").touch()
        for folder in delivery.EXCLUDED:
            for parent in (app, self.root):
                (parent / folder).mkdir(parents=True)
                (parent / folder / "test").touch()
        with patch.object(delivery, "APP", app):
            delivery.prepare()
        for folder in delivery.EXCLUDED:
            self.assertFalse((app / folder).exists())
            self.assertTrue((self.root / folder / "test").is_file())

    def test_registry(self):
        data = json.loads((ROOT / "docs/upstream.json").read_text(encoding="utf-8"))
        self.assertEqual(set(data), {"Snapmaker", "JPaulMora", "rmcc", "TechJeeper"})
        tasks = set()
        for source in data.values():
            self.assertRegex(source["revision"], r"^[0-9a-f]{40}$")
            self.assertTrue(source["license"])
            for item in source["patches"]:
                self.assertRegex(item["commit"], r"^[0-9a-f]{40}$")
                self.assertTrue(item["author"])
                self.assertIn(item["check"], {"included", "ancestor", "conflict", "applies"})
                tasks.add(item["task"])
        self.assertEqual(tasks, {"01B", "04B", "06H", "13F", "07B"})
