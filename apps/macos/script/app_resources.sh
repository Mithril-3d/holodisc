#!/usr/bin/env bash
# The app's bundled scripts and starter shapes. Every file in Sources/HoloDiscCore/Resources ships.
# Both build paths copy with this file, so there is no second list to keep up to date.
#   app_resources.sh copy <Contents/Resources>
#   app_resources.sh verify <HoloDisc.app>
set -euo pipefail
SRC="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)/Sources/HoloDiscCore/Resources"
[ "$#" -eq 2 ] || { echo "Usage: $0 copy <resources folder> | verify <app>" >&2; exit 2; }

list="$(cd "$SRC" && find . -type f ! -name '.*' | sort)"
[ -n "$list" ] || { echo "✗ No app resources in $SRC" >&2; exit 1; }
count=0
bad=0
while IFS= read -r file; do
  file="${file#./}"
  count=$((count + 1))
  case "$1" in
    copy)
      mkdir -p "$(dirname "$2/$file")"
      cp -f "$SRC/$file" "$2/$file"
      ;;
    verify)
      if ! cmp -s "$SRC/$file" "$2/Contents/Resources/$file"; then
        echo "✗ Missing or outdated in $(basename "$2"): Contents/Resources/$file" >&2
        bad=1
      fi
      ;;
    *) echo "Unknown command '$1'" >&2; exit 2 ;;
  esac
done <<< "$list"
[ "$bad" -eq 0 ] || exit 1
if [ "$1" = verify ]; then echo "✓ $count app resources"; fi
