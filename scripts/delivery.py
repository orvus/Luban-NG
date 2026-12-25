"""Build the review inventory locally. No upload, registry query or license inference."""
import argparse
import json
from pathlib import Path
import re
import shutil
import subprocess
import zipfile

ROOT = Path(__file__).resolve().parents[1]
APP = ROOT / "dist/Luban"
DROP = ROOT / ".luban-ng/ci/test"
EXCLUDED = ("resources/fonts", "resources/luban-case-library")
NOTICE = re.compile(r"^(licen[cs]e|copying|notice|copyright|third[-_ ]party)(\b|_)", re.I)


def git(repo, *args):
    return subprocess.check_output(["git", "-C", str(repo), *args], encoding="utf-8").strip()


def inventory(root, destination):
    lock = root / "package-lock.json"
    packages = json.loads(lock.read_text(encoding="utf-8"))["packages"]
    rows = []
    with zipfile.ZipFile(destination / "notices.zip", "w", zipfile.ZIP_DEFLATED) as archive:
        for location, dep in sorted(packages.items()):
            if not location or not location.startswith("node_modules/"):
                continue
            directory = (root / location).resolve()
            if not directory.is_relative_to(root.resolve()):
                raise ValueError(f"Outside package tree: {location}")
            manifest = directory / "package.json"
            present = manifest.is_file() and not manifest.is_symlink()
            meta = json.loads(manifest.read_text(encoding="utf-8")) if present else {}
            files = []
            if present:
                for file in sorted(directory.iterdir()):
                    if NOTICE.match(file.name) and file.is_file() and not file.is_symlink():
                        archive.write(file, location + "/" + file.name)
                        files.append(file.name)
            license_id = meta.get("license") or dep.get("license")
            source = meta.get("repository") or dep.get("resolved")
            rows.append(dict(path=location, name=meta.get("name"), version=meta.get("version", dep.get("version")),
                             license=license_id, source=source, integrity=dep.get("integrity"), notices=files,
                             status=("absent" if not present else
                                     "documented" if files and license_id and source else "review")))
    shutil.copyfile(lock, destination / lock.name)
    (destination / "dependencies.json").write_text(json.dumps(rows, indent=2), encoding="utf-8")
    print(root.name, {key: sum(r["status"] == key for r in rows) for key in ("absent", "review", "documented")})
    return rows


def prepare():
    if not (APP / "src/main.js").is_file() or APP.resolve() != APP:
        raise RuntimeError("Compile the application first")
    for item in EXCLUDED:
        folder = APP / item
        if folder.is_dir() and folder.resolve() == folder:
            shutil.rmtree(folder)
        if folder.exists():
            raise ValueError(item)
    for folder in APP.rglob(".git"):
        raise ValueError(f"Unexpected git metadata: {folder}")


def collect(drop, app):
    drop.mkdir(parents=True, exist_ok=True)
    revision = git(ROOT, "rev-parse", "HEAD")
    shutil.copyfile(ROOT / "docs/test-windows.md", drop / "README.md")
    source = drop / "source"
    source.mkdir(exist_ok=True)
    samples = sorted((drop / "projects").glob("*.snap*"))
    if app is not None and {path.name for path in samples} != {
            "laser-flat.snaplzr", "laser-rotary.snaplzr", "cnc-flat.snapcnc", "cnc-rotary.snapcnc"}:
        raise ValueError("Expected the four native 00B projects in the test package")
    for path in ["LICENSE", "docs/Environment-Windows.md", "docs/Development.md",
                 "docs/registre-amont.md", "docs/upstream.json", ".gitmodules"]:
        shutil.copyfile(ROOT / path, source / Path(path).name.lstrip("."))
    git(ROOT, "archive", "-o", str(source / "luban-ng.zip"), revision, "--", ".",
        ":(exclude)resources/fonts", ":(exclude)src/app/resources/fonts/Interstate-*")
    lines = [f"https://github.com/orvus/Luban-NG/tree/{revision}"]
    for entry in git(ROOT, "config", "-f", ".gitmodules", "--get-regexp", r"^submodule\..*\.path$").splitlines():
        key, location = entry.split(" ", 1)
        sha = git(ROOT, "rev-parse", "HEAD:" + location)
        url = git(ROOT, "config", "-f", ".gitmodules", "--get", key[:-4] + "url").removesuffix(".git")
        lines.append(f"{location} {url}/tree/{sha}")
        if location not in EXCLUDED:
            git(ROOT / location, "archive", "-o", str(source / (Path(location).name + ".zip")), sha)
    (source / "REVISIONS.txt").write_text("\n".join(lines) + "\n", encoding="utf-8")
    for root, name in [(ROOT, "build"), (app, "runtime")]:
        if root is None:
            continue
        target = drop / name
        target.mkdir(exist_ok=True)
        inventory(root, target)
        shutil.copyfile(root / "package.json", target / "package.json")
    if app:
        for filename in ["LICENSE.electron.txt", "LICENSES.chromium.html"]:
            file = ROOT / "output/win-unpacked" / filename
            if file.is_file():
                shutil.copyfile(file, drop / "runtime" / filename)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=["prepare", "collect", "inventory"])
    mode = parser.parse_args().action
    if mode == "prepare":
        prepare()
    elif mode == "inventory":
        collect(ROOT / ".luban-ng/inventory", None)
    else:
        collect(DROP, APP)
