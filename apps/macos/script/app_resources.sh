#!/usr/bin/env bash
# The app's bundled scripts and starter shapes. Every file in Sources/HoloDiscCore/Resources ships.
# Both build paths copy with this file, so there is no second list to keep up to date.
#   app_resources.sh copy <Contents/Resources>
#   app_resources.sh verify <HoloDisc.app>
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
[ "$#" -eq 2 ] || { echo "Usage: $0 copy <resources folder> | verify <app>" >&2; exit 2; }

check_resources() {
  local SRC="$1" action="$2" dest="$3"
  list="$(cd "$SRC" && find . -type f ! -name '.*' | sort)"
  [ -n "$list" ] || { echo "✗ No app resources in $SRC" >&2; exit 1; }
  while IFS= read -r file; do
    file="${file#./}"
    count=$((count + 1))
    case "$action" in
      copy)
        mkdir -p "$(dirname "$dest/$file")"
        cp -f "$SRC/$file" "$dest/$file"
        ;;
      verify)
        if ! cmp -s "$SRC/$file" "$dest/Contents/Resources/$file"; then
          echo "✗ Missing or outdated in $(basename "$dest"): Contents/Resources/$file" >&2
          bad=1
        fi
        ;;
      *) echo "Unknown command '$1'" >&2; exit 2 ;;
    esac
  done <<< "$list"
}

count=0
bad=0
check_resources "$ROOT/Sources/HoloDiscCore/Resources" "$@"
check_resources "$ROOT/Localization" "$@"
[ "$bad" -eq 0 ] || exit 1
if [ "$1" = verify ]; then echo "✓ $count app resources"; fi
