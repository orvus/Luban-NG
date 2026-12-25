#!/usr/bin/env python3
"""Diagnostic local de Luban NG, sans installation, téléchargement ou équipement."""
from __future__ import annotations

import argparse
import json
import os
from pathlib import Path
import platform
import re
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
MODULES = (
    "packages/luban-print-settings",
    "packages/luban-print-settings-docs",
    "resources/luban-case-library",
)


def system_name():
    system = platform.system()
    if system == "Linux" and ("microsoft" in platform.release().lower()
                              or os.environ.get("WSL_DISTRO_NAME")):
        return "WSL"
    return system


def run(root, *args, **extra):
    env = dict(os.environ)
    for name in ("NODE_OPTIONS", "NODE_PATH", "GIT_DIR", "GIT_WORK_TREE", "GIT_INDEX_FILE",
                 "ELECTRON_RUN_AS_NODE", "ELECTRON_OVERRIDE_DIST_PATH", "BASH_ENV"):
        env.pop(name, None)
    env.update(GIT_OPTIONAL_LOCKS="0", GIT_NO_LAZY_FETCH="1", GIT_ALLOW_PROTOCOL="",
               GIT_TERMINAL_PROMPT="0", npm_config_offline="true", npm_config_logs_max="0",
               npm_config_update_notifier="false", **extra)
    try:
        process = subprocess.run(
            args, cwd=root, env=env, stdin=subprocess.DEVNULL, capture_output=True,
            text=True, encoding="utf-8", errors="replace", timeout=20,
        )
    except FileNotFoundError:
        return False, "introuvable dans le PATH"
    except subprocess.TimeoutExpired:
        return False, "délai de 20 s dépassé"
    except OSError as exc:
        return False, str(exc)
    if process.returncode:
        reason = process.stderr or process.stdout or f"code {process.returncode}"
        return False, reason.splitlines()[0][:300]
    return True, (process.stdout or process.stderr).strip()


def check(name, status, detail, **data):
    return dict(name=name, status=status, detail=detail, **data)


def version(root, name, command, reference=None, minimum=None):
    ok, output = run(root, *command)
    if not ok or not output:
        return check(name, "missing", output or "version non communiquée")
    actual = output.splitlines()[0]
    if reference is not None:
        match = re.match(r"^v?(\d+)\.", actual)
        if not match:
            return check(name, "error", f"version illisible — {actual}")
        major = int(match[1])
        if minimum and major < minimum:
            return check(name, "error", f"{actual} — minimum déclaré {minimum}")
        if major != reference:
            return check(name, "warning", f"{actual} — référence amont {reference}.x")
    return check(name, "ok", actual)


def fontconfig(root, compiler):
    # font-scanner utilise directement l’en-tête et -lfontconfig. pkg-config
    # pourrait échouer sur une dépendance transitive sans empêcher ce build.
    ok, output = run(root, compiler, "-dM", "-E", "-x", "c++",
                     "-include", "fontconfig/fontconfig.h", "-")
    if not ok:
        return check("Fontconfig", "missing", f"en-tête inaccessible — {output}")
    macros = dict(re.findall(r"^#define FC_(MAJOR|MINOR|REVISION) (\d+)", output, re.M))
    release = ".".join(macros.get(key, "?") for key in ("MAJOR", "MINOR", "REVISION"))
    ok, library = run(root, compiler, "-print-file-name=libfontconfig.so")
    if not ok or not library or not (root / library).is_file():
        return check("Fontconfig", "missing", f"en-tête {release}, libfontconfig.so introuvable")
    return check("Fontconfig", "ok", f"en-tête {release} et bibliothèque de développement")


def tools(root, system):
    windows = system == "Windows"
    yield check("Python", "error" if sys.version_info < (3, 11) else
                "ok" if sys.version_info[:2] == (3, 12) else "warning",
                f"{platform.python_version()} — minimum 3.11, référence 3.12")
    yield version(root, "Git", ["git", "--version"])
    bash = shutil.which("bash")
    if windows and (not bash or "system32" in bash.lower()):
        yield check("Git Bash", "missing", "ouvrir Git Bash avec son Bash en tête du PATH")
    else:
        yield version(root, "Git Bash" if windows else "Bash",
                      [bash or "bash", "--noprofile", "--norc", "--version"])
    yield version(root, "Node.js", ["node", "--version"], reference=20, minimum=16)
    npm = "npm.cmd" if windows else "npm"
    yield version(root, "npm", [shutil.which(npm) or npm, "--version"], reference=9)
    if windows:
        if shutil.which("cl"):
            yield version(root, "MSVC", ["cl", "/?"])
        else:
            vswhere = Path(os.environ.get("ProgramFiles(x86)", "C:/Program Files (x86)")) / (
                "Microsoft Visual Studio/Installer/vswhere.exe")
            ok, value = run(root, str(vswhere), "-latest", "-products", "*", "-requires",
                            "Microsoft.VisualStudio.Component.VC.Tools.x86.x64",
                            "-property", "installationVersion")
            yield check("MSVC", "ok" if ok and value else "missing",
                        f"Visual Studio {value} avec outils C++" if ok and value else
                        "outils C++ absents ou invisibles depuis ce terminal")
    else:
        compiler = os.environ.get("CXX") or "c++"
        yield version(root, "C++", [compiler, "--version"])
        yield version(root, "make", ["make", "--version"])
        if system in {"Linux", "WSL"}:
            yield fontconfig(root, compiler)
            if not (os.environ.get("DISPLAY") or os.environ.get("WAYLAND_DISPLAY")):
                yield check("Affichage", "warning", "aucune session graphique annoncée")


def revisions(root):
    ok, commit = run(root, "git", "rev-parse", "--verify", "HEAD")
    if not ok:
        yield check("HEAD", "error", commit)
        return
    yield check("HEAD", "ok", commit)
    ok, tree = run(root, "git", "ls-tree", "-z", commit, "--", *MODULES)
    if not ok:
        yield check("Sous-modules", "error", tree)
        return
    expected = {}
    for entry in tree.split("\0"):
        meta, _, path = entry.partition("\t")
        if meta.startswith("160000 commit "):
            expected[path] = meta.split()[-1]
    for name in MODULES:
        folder = root / name
        target = expected.get(name)
        if not target:
            yield check(name, "error", "référence de sous-module absente du commit")
        elif not (folder / ".git").exists():
            yield check(name, "missing", f"sous-module non initialisé — attendu {target}",
                        expected=target)
        else:
            ok, actual = run(folder, "git", "rev-parse", "--verify", "HEAD")
            if not ok:
                yield check(name, "error", f"sous-module illisible — {actual}", expected=target)
            elif actual != target:
                yield check(name, "mismatch", f"{actual} — attendu {target}",
                            expected=target, actual=actual)
            else:
                yield check(name, "ok", actual, expected=target, actual=actual)


def electron(root, system):
    requested = json.loads((root / "package.json").read_text(encoding="utf-8"))
    target = requested["devDependencies"]["electron"]
    dist = root / "node_modules/electron/dist"
    executable = dist / {"Windows": "electron.exe", "Darwin": "Electron.app/Contents/MacOS/Electron"
                         }.get(system, "electron")
    if not executable.is_file():
        yield check("Electron", "missing", f"binaire absent — attendu {target} pour {system}")
        return
    ok, message = run(root, str(executable), str(root / "scripts/doctor.cjs"),
                      ELECTRON_RUN_AS_NODE="1")
    if not ok:
        yield check("Electron", "error", f"exécution impossible — {message}")
        return
    probe = json.loads(message)
    actual = probe["electron"]
    host = {"Windows": "win32", "Darwin": "darwin"}.get(system, "linux")
    status = "ok" if actual == target and probe["platform"] == host else "mismatch"
    yield check("Electron", status,
                f"{actual} {probe['platform']}/{probe['arch']} — Node {probe['node']}, "
                f"ABI {probe['abi']} — attendu {target} {host}")
    for result in probe["checks"]:
        yield check(result["name"], result["status"], result["detail"])


def diagnose(root=ROOT):
    system = system_name()
    results = list(tools(root, system))
    results.extend(revisions(root))
    if not (root / "packages/luban-platform/dist/index.js").is_file():
        results.append(check("luban-platform", "missing", "exécuter npm run build:platform après installation"))
    try:
        results.extend(electron(root, system))
    except (OSError, ValueError, KeyError, TypeError) as exc:
        results.append(check("Electron", "error", f"manifeste ou réponse de sonde invalide — {exc}"))
    failures = [r for r in results if r["status"] not in ("ok", "warning")]
    return {"system": system, "arch": platform.machine(), "checks": results,
            "first_failure": failures[0]["name"] if failures else None,
            "exit_code": 3 if failures else 0}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--json", action="store_true", help="rapport JSON sur la sortie standard")
    args = parser.parse_args()
    report = diagnose()
    if args.json:
        print(json.dumps(report, indent=2))
    else:
        print(f"Luban NG — {report['system']} {report['arch']}")
        labels = {"ok": "OK", "warning": "ÉCART", "missing": "ABSENT",
                  "mismatch": "VERSION", "abi": "ABI", "error": "ERREUR"}
        for row in report["checks"]:
            print(f"[{labels[row['status']]}] {row['name']} — {row['detail']}")
        if report["first_failure"]:
            print(f"Premier blocage — {report['first_failure']}. Voir docs/Development.md.")
    return report["exit_code"]


if __name__ == "__main__":
    sys.exit(main())
