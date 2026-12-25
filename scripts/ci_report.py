"""Log a fixed CI command without changing its exit status or passing it to a shell."""
import html
import json
import os
from pathlib import Path
import platform
import re
import shutil
import subprocess
import sys
import time

FAIL = re.compile(r"^not ok\b|\berror TS\d+|\berror in\b|\b(?:error|failed|fatal|exception)\b(?!;)|\w+Error:", re.I)
ANSI = re.compile(r"\x1b\[[0-9;]*[a-zA-Z]")


def version(*args):
    exe = shutil.which(args[0])
    if not exe:
        return "absent"
    result = subprocess.run([exe, *args[1:]], capture_output=True, text=True, timeout=30)
    return result.stdout.strip() if not result.returncode else "indisponible"


def report(stage, cmd, folder):
    if not re.fullmatch(r"[a-z0-9-]+", stage) or not cmd:
        raise ValueError("Invalid stage or empty command")
    folder.mkdir(parents=True, exist_ok=True)
    metadata = {
        "command": subprocess.list2cmdline(cmd),
        "revision": version("git", "rev-parse", "HEAD"),
        "platform": platform.platform(),
        "python": platform.python_version(),
        "node": version("node", "--version"),
        "npm": version("npm", "--version"),
    }
    electron = Path("node_modules/electron/package.json")
    if electron.is_file():
        metadata["electron"] = json.loads(electron.read_text(encoding="utf-8"))["version"]
    clock = time.monotonic()
    first = last = ""
    with (folder / (stage + ".log")).open("w", encoding="utf-8") as log:
        try:
            with subprocess.Popen([shutil.which(cmd[0]) or cmd[0], *cmd[1:]], stdout=subprocess.PIPE,
                                  stderr=subprocess.STDOUT, encoding="utf-8", errors="replace") as proc:
                for line in proc.stdout:
                    clean = ANSI.sub("", line).rstrip()
                    print(" | " + clean, flush=True)
                    log.write(clean + "\n")
                    if clean:
                        last = clean
                        if not first and FAIL.search(clean):
                            first = clean
                status = proc.wait()
        except OSError as exc:
            last = str(exc)
            log.write(last + "\n")
            status = 127
    metadata.update(exit=status, seconds=round(time.monotonic() - clock, 2),
                    failure=(first or last or "Aucune sortie")[:500] if status else "")
    details = json.dumps(metadata, ensure_ascii=False, indent=2)
    (folder / (stage + ".json")).write_text(details + "\n", encoding="utf-8")
    print(details)
    if os.getenv("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8") as out:
            label = "Échec" if status else "OK"
            out.write(f"### {stage} — {label}\n\n<pre>{html.escape(details)}</pre>\n\n")
    return status


if __name__ == "__main__":
    sys.exit(report(sys.argv[1], sys.argv[2:], Path(".luban-ng/ci/logs")))
