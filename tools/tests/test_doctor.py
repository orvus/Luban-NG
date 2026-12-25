"""Diagnostic 00A sur un dépôt éphémère, sans npm install, Electron ni matériel."""
import importlib.util
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import unittest
from unittest.mock import patch

SCRIPTS = Path(__file__).resolve().parents[2] / "scripts"
SPEC = importlib.util.spec_from_file_location("doctor", SCRIPTS / "doctor.py")
doctor = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(doctor)


class DoctorTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory(prefix="Luban NG essai ")
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name).resolve()
        self.env = {k: v for k, v in os.environ.items()
                    if not k.startswith(("GIT_", "NODE_", "ELECTRON_"))}
        self.env.update(GIT_CONFIG_GLOBAL=os.devnull, GIT_CONFIG_NOSYSTEM="1",
                        GIT_AUTHOR_NAME="Test", GIT_AUTHOR_EMAIL="test@example.invalid",
                        GIT_COMMITTER_NAME="Test", GIT_COMMITTER_EMAIL="test@example.invalid")
        (self.root / "scripts").mkdir()
        for source in SCRIPTS.glob("doctor.*"):
            shutil.copyfile(source, self.root / "scripts" / source.name)
        (self.root / "package.json").write_text('{"devDependencies":{"electron":"15.5.7"}}')

    def git(self, root, *args, data=""):
        # --index-info consumes LF records. Windows text mode adds a CR to
        # each gitlink path, which Git for Windows then ignores.
        return subprocess.check_output(["git", *args], cwd=root, env=self.env,
                                       input=data.encode("utf-8")).decode("utf-8").strip()

    def test_gitlinks_present_missing_and_different_from_head(self):
        self.git(self.root, "init", "-q")
        entries = []
        for i, name in enumerate(doctor.MODULES):
            module = self.root / name
            module.mkdir(parents=True)
            self.git(module, "init", "-q")
            empty = self.git(module, "mktree")
            oid = self.git(module, "commit-tree", empty, "-m", f"Module {i}")
            self.git(module, "update-ref", "HEAD", oid)
            entries.append(f"160000 {oid}\t{name}\n")
        self.git(self.root, "update-index", "--index-info", data="".join(entries))
        tree = self.git(self.root, "write-tree")
        head = self.git(self.root, "commit-tree", tree, "-m", "Dépôt temporaire")
        self.git(self.root, "update-ref", "HEAD", head)
        before = self.git(self.root, "status", "--porcelain")
        results = list(doctor.revisions(self.root))
        self.assertEqual([r["status"] for r in results], ["ok"] * 4)
        self.assertEqual(self.git(self.root, "status", "--porcelain"), before)
        (self.root / doctor.MODULES[0]).rename(self.root / "réserve")
        other = self.root / doctor.MODULES[1]
        different = self.git(other, "commit-tree", empty, "-m", "Autre révision")
        self.git(other, "update-ref", "HEAD", different)
        results = list(doctor.revisions(self.root))
        self.assertEqual([r["status"] for r in results], ["ok", "missing", "mismatch", "ok"])
        self.assertEqual(results[2]["actual"], different)
        self.assertNotEqual(results[2]["expected"], different)

    def test_system_is_not_deduced_from_windows_path(self):
        with patch.dict(os.environ, {}, clear=True), patch.object(doctor.platform, "system",
                                                                  return_value="Linux"):
            with patch.object(doctor.platform, "release", return_value="6.1-Linux"):
                self.assertEqual(doctor.system_name(), "Linux")
            with patch.object(doctor.platform, "release", return_value="6.1-microsoft-standard-WSL2"):
                self.assertEqual(doctor.system_name(), "WSL")
        with patch.object(doctor.platform, "system", return_value="Windows"):
            self.assertEqual(doctor.system_name(), "Windows")

    def test_missing_electron_and_wrong_target(self):
        self.assertEqual(list(doctor.electron(self.root, "WSL"))[0]["status"], "missing")
        binary = self.root / "node_modules/electron/dist/electron.exe"
        binary.parent.mkdir(parents=True)
        binary.touch()
        result = dict(electron="15.0.0", node="16", abi="98", platform="win32", arch="x64", checks=[])
        with patch.object(doctor, "run", return_value=(True, json.dumps(result))) as run:
            checks = list(doctor.electron(self.root, "Windows"))
        self.assertEqual(checks[0]["status"], "mismatch")
        run.assert_called_once_with(self.root, str(binary), str(self.root / "scripts/doctor.cjs"),
                                    ELECTRON_RUN_AS_NODE="1")

    def test_missing_tool_and_version_warning(self):
        with patch.object(doctor, "run", return_value=(False, "absent")):
            self.assertEqual(doctor.version(self.root, "npm", ["npm"])["status"], "missing")
        with patch.object(doctor, "run", return_value=(True, "v24.0.1")):
            self.assertEqual(doctor.version(self.root, "node", ["node"], 20, 16)["status"], "warning")

    def test_fontconfig_header_without_library(self):
        definitions = "#define FC_MAJOR 2\n#define FC_MINOR 15\n#define FC_REVISION 0"
        with patch.object(doctor, "run", side_effect=[(True, definitions), (True, "libfontconfig.so")]):
            result = doctor.fontconfig(self.root, "c++")
        self.assertEqual(result["status"], "missing")
        self.assertIn("2.15.0", result["detail"])
        self.assertIn("libfontconfig.so", result["detail"])

    def test_missing_or_unreadable_files_do_not_hide_first_failure(self):
        (self.root / "package.json").write_text("{")
        with patch.object(doctor, "tools", return_value=[doctor.check("C++", "missing", "absent")]):
            report = doctor.diagnose(self.root)
        self.assertEqual(report["first_failure"], "C++")
        self.assertEqual(report["exit_code"], 3)
        self.assertEqual(report["checks"][-1]["status"], "error")

    def stub(self, name, content):
        path = self.root / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(content, encoding="utf-8")

    def node(self, script):
        return subprocess.check_output(["node", "-e", script], cwd=self.root, env=self.env,
                                       timeout=10, encoding="utf-8")

    def serial_double(self):
        self.stub("node_modules/serialport/index.js", """
class RealPort {
    constructor() { throw new Error('Port réel interdit'); }
    static list() { throw new Error('Inventaire matériel interdit'); }
}
class Mock {
    constructor(opts) { if (opts.path !== this.constructor.path) throw new Error('Port inconnu'); }
    open(cb) { cb(); }
    close(cb) { cb(); }
}
Mock.binding = { createPort(path) { Mock.path = path; } };
module.exports = { SerialPort: RealPort, SerialPortMock: Mock };
""")

    @unittest.skipUnless(shutil.which("node"), "Test JavaScript facultatif sans Node")
    def test_probe_classifies_abi_and_missing_builds_separately(self):
        self.serial_double()
        self.stub("node_modules/font-scanner/index.js", "throw Error('There is no built binary for font-manager')")
        self.stub("node_modules/font-scanner/build/Release/fontmanager.node", "")
        self.stub("node_modules/@snapmaker/luban-platform/index.js", "exports.WorkflowStatus = {};")
        data = json.loads(self.node("""
Object.defineProperty(process.versions, 'electron', { value: '15.5.7' });
process.env.ELECTRON_RUN_AS_NODE = '1';
require.extensions['.node'] = () => { throw Error('NODE_MODULE_VERSION 108 vs 98'); };
require('./scripts/doctor.cjs').probe().then(result => console.log(JSON.stringify(result)));
"""))
        self.assertEqual({r["name"]: r["status"] for r in data["checks"]},
                         {"@snapmaker/luban-platform": "ok", "font-scanner": "abi",
                          "@serialport/bindings-cpp": "missing", "SerialPortMock": "ok"})

    @unittest.skipUnless(shutil.which("node"), "Test JavaScript facultatif sans Node")
    def test_development_launcher_isolates_profile_serial_and_network(self):
        self.serial_double()
        self.stub("node_modules/electron/index.js", """
exports.app = { paths: {}, commandLine: { appendSwitch() {} }, setPath(name, value) { this.paths[name] = value; } };
""")
        self.stub("output/src/server/services/machine/network-discover/NetworkedMachineFinder.js",
                  "throw new Error('Découverte réseau interdite');")
        self.stub("output/src/server/services/machine/channels/SacpUdpChannel.js",
                  "throw new Error('Écoute UDP interdite');")
        self.stub("output/src/server/lib/downloadManager.js",
                  "throw new Error('Téléchargement interdit');")
        self.stub("output/src/server/services/api/api-online-resources-service.js",
                  "throw new Error('Requête externe interdite');")
        self.stub("output/src/main.js", """
const { app } = require('electron');
const { SerialPort } = require('serialport');
const finder = require('./server/services/machine/network-discover/NetworkedMachineFinder').default;
const { sacpUdpChannel } = require('./server/services/machine/channels/SacpUdpChannel');
const downloads = require('./server/lib/downloadManager').default;
downloads.downloadIfNotExist('factice');
const feeds = require('./server/services/api/api-online-resources-service');
const response = { status(code) { this.code = code; return this; }, send(value) { this.data = value; } };
feeds.getInformationFlowData({}, response);
if (response.code !== 200 || Object.keys(response.data).length) throw Error('Flux externe non isolé');
feeds.getUserInfoData({}, response);
if (response.code !== 503) throw Error('Compte en ligne non isolé');
if (!sacpUdpChannel) throw new Error('Le canal simulé est absent');
Promise.all([SerialPort.list(), finder.list()]).then(([ports, network]) => {
    new SerialPort({path: ports[0].path});
    console.log(JSON.stringify({profile: app.paths, ports, network, mode: process.env.NODE_ENV}));
});
""")
        sample = """
process.type = 'browser';
require('os').tmpdir = () => process.cwd();
require('./scripts/doctor.preview.cjs');
"""
        first, second = [json.loads(self.node(sample).splitlines()[-1]) for _ in range(2)]
        self.assertEqual(first["ports"][0]["path"], "LUBAN-NG-MOCK")
        self.assertEqual(first["network"], [])
        self.assertEqual(first["mode"], "development")
        self.assertNotEqual(first["profile"], second["profile"])
        self.assertEqual(first["profile"]["appData"], first["profile"]["userData"])
        self.assertTrue(Path(first["profile"]["appData"]).is_relative_to(self.root))


if __name__ == "__main__":
    unittest.main()
