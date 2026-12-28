#!/usr/bin/env bash
# Tests for the app resources and the committed Xcode project. No signing identity or Mac needed.
set -euo pipefail
dir="$(cd "$(dirname "$0")" && pwd)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
app="$work/Demo App.app"

bash "$dir/app_resources.sh" copy "$app/Contents/Resources"
bash "$dir/app_resources.sh" verify "$app"
reject() {
  if bash "$dir/app_resources.sh" verify "$app" 2>"$work/error"; then
    echo "Expected a failure for $1." >&2
    exit 1
  fi
  grep -F "$1" "$work/error" >/dev/null
}
python3 - "$app/Contents/Resources" "$dir/../Sources/HoloDiscMac" <<'PYTHON'
import json, re, sys
from pathlib import Path

def catalog(lang):
    path = Path(sys.argv[1]) / (lang + ".lproj") / "Localizable.strings"
    entries = {}
    for line in path.read_text().splitlines():
        key, value = map(json.loads, re.split(r'(?<=") = (?=")', line.removesuffix(";"), maxsplit=1))
        assert key not in entries and value.strip(), key
        assert sorted(re.findall(r"%(?:@|lld)|\{v[0-9]+\}", key)) == sorted(re.findall(r"%(?:@|lld)|\{v[0-9]+\}", value)), key
        entries[key] = value
    return entries

en, ja = catalog("en"), catalog("ja")
assert en.keys() == ja.keys()
assert en["New Disc"] == "New Disc" and ja["New Disc"] == "新規ディスク"
# SwiftUI resolves these literals through the scene locale. Named values go
# through StudioLanguage so substitutions never become localization keys.
ui = re.compile(r'\b(?:Text|Button|Label|Toggle|Section|Picker|LabeledContent|Menu|GroupBox|DisclosureGroup|Link|TextField|SecureField|help|accessibilityLabel|accessibilityHint|navigationTitle|StudioLanguage\.label|showStatus)\("([^"\\]+)"')
for path in Path(sys.argv[2]).glob("*.swift"):
    for line in path.read_text().splitlines():
        if line.strip().startswith("//"):
            continue
        for key in ui.findall(line):
            if key in {"OK", "HOLODISC", "HoloDisc", "DVD", "CD", "Blu-ray", "font|"} or key.startswith(("node ", "npm ", "@")) or ".com" in key or ".app/" in key:
                continue
            if re.search("[A-Za-z]{2}", key):
                assert key in ja, (path.name, key)
PYTHON
rm "$app/Contents/Resources/ja.lproj/Localizable.strings"
reject ja.lproj/Localizable.strings
bash "$dir/app_resources.sh" copy "$app/Contents/Resources"
rm "$app/Contents/Resources/PrintCheck.js"
reject PrintCheck.js
bash "$dir/app_resources.sh" copy "$app/Contents/Resources"
mesh="$(cd "$app/Contents/Resources" && find StarterMeshes -type f | head -n 1)"
echo changed >> "$app/Contents/Resources/$mesh"
reject "$mesh"

# A fresh checkout can build from the committed project, so it must hold the same
# build script and version as project.yml.
python3 - "$dir/../Xcode" <<'PY'
import re, sys
from pathlib import Path
root = Path(sys.argv[1])
spec = (root / "project.yml").read_text()
project = (root / "HoloDisc.xcodeproj/project.pbxproj").read_text()
block = re.search(r"\n( +)script: \|\n((?:\1  .*\n|\n)+)", spec)
indent = len(block[1]) + 2
script = "\n".join(line[indent:] for line in block[2].rstrip("\n").split("\n")) + "\n"
found = re.findall(r'shellScript = "((?:[^"\\]|\\.)*)";', project)
unescape = lambda s: re.sub(r"\\(.)", lambda m: {"n": "\n", "t": "\t"}.get(m[1], m[1]), s)
fix = "Run `xcodegen generate --spec Xcode/project.yml --project Xcode` in macos/ and commit the project."
if [unescape(s) for s in found] != [script]:
    sys.exit("The committed Xcode project has an old build script. " + fix)
for key in ("MARKETING_VERSION", "CURRENT_PROJECT_VERSION"):
    want = re.search(key + r': "([^"]+)"', spec)[1]
    if set(re.findall(key + r" = ([^;]+);", project)) != {want}:
        sys.exit(f"The committed Xcode project has another {key} than project.yml. " + fix)
PY
echo 'App resource checks passed.'
