"""Stamp a new version so open copies of Fretwise show the "new version ready" banner.
Run before each push:  python3 tools/release.py "Short note about what changed"
"""
import json, re, sys, datetime, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
v = datetime.datetime.now().strftime("%Y-%m-%d.%H%M")
note = sys.argv[1] if len(sys.argv) > 1 else ""
idx = root / "index.html"
s = idx.read_text()
s, n = re.subn(r'const APP_VERSION="[^"]*";', f'const APP_VERSION="{v}";', s)
assert n == 1, "APP_VERSION not found"
idx.write_text(s)
(root / "version.json").write_text(json.dumps({"v": v, "note": note}) + "\n")
print("version", v)
