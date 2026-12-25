"""Reproduce the upstream register with local Git objects. Never fetch, apply or run patches."""
import argparse
import json
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[1]
REGISTER = ROOT / "docs/upstream.json"


def git(root, *args):
    return subprocess.check_output(["git", "-C", str(root), *args], encoding="utf-8").strip()


def verdict(repo, patch, base):
    sha = patch["commit"]
    if patch["check"] == "included":
        original = git(repo, "rev-parse", sha + ":" + patch["path"])
        actual = git(ROOT, "rev-parse", "HEAD:" + patch["path"])
        return "included" if actual == original else "diverged"
    if patch["check"] == "ancestor":
        result = subprocess.run(["git", "-C", str(base), "merge-base", "--is-ancestor", sha, "HEAD"])
        return "ancestor" if result.returncode == 0 else "unconfirmed"
    diff = subprocess.check_output(["git", "-C", str(repo), "diff", "--no-ext-diff", sha + "^", sha])
    result = subprocess.run(["git", "apply", "--check", "--whitespace=nowarn", "-"],
                            cwd=ROOT, input=diff, capture_output=True)
    if result.returncode not in (0, 1):
        raise RuntimeError(result.stderr[:200])
    return "conflict" if result.returncode else "applies"


def main(directory):
    data = json.loads(REGISTER.read_text(encoding="utf-8"))
    base = directory / "JPaulMora"
    if git(base, "rev-parse", "HEAD") != data["JPaulMora"]["revision"]:
        raise ValueError("Check out the Luban Next revision from docs/upstream.json")
    license_blob = git(ROOT, "rev-parse", "HEAD:LICENSE")
    errors = []
    for owner, source in data.items():
        repo = directory / owner
        for item in [source, *source["patches"]]:
            revision = item.get("commit") or item["revision"]
            package = json.loads(git(repo, "show", revision + ":package.json"))
            author = git(repo, "show", "-s", "--format=%an", revision)
            if (author != item["author"] or package.get("license") != source["license"]
                    or git(repo, "rev-parse", revision + ":LICENSE") != license_blob):
                errors.append(f"{owner}@{revision}: attribution / license")
            if "check" in item:
                current = verdict(repo, item, base)
                print(item["task"], owner, revision[:8], current)
                if current != item["check"]:
                    errors.append(f"{revision}: expected {item['check']}, got {current}")
    if errors:
        raise SystemExit("\n".join(errors))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path, help="Local clones named after each owner")
    main(parser.parse_args().directory)
