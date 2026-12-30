#!/usr/bin/env bash
# Copy a fresh club-data drop into public/data/.
# Usage:
#   scripts/update-data.sh path/to/folder
#   scripts/update-data.sh path/to/zestion-data.zip
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
src="${1:-}"
required=(report.json narrative.json opponents.json jokes.json club_page_awards.json reactions.json)
optional=(report.schema.json report.en.md report.ru.md)

if [[ -z "$src" ]]; then
  echo "Usage: scripts/update-data.sh <folder-or-zip>" >&2
  exit 1
fi

tmpdir=""
cleanup() { [[ -n "$tmpdir" ]] && rm -rf "$tmpdir"; }
trap cleanup EXIT

if [[ -f "$src" && "$src" == *.zip ]]; then
  tmpdir="$(mktemp -d)"
  unzip -q "$src" -d "$tmpdir"
  src="$tmpdir"
fi

if [[ ! -d "$src" ]]; then
  echo "Not a folder or zip: $1" >&2
  exit 1
fi

# Accept either the files themselves or a single nested folder.
if [[ ! -f "$src/report.json" ]]; then
  nested="$(find "$src" -maxdepth 2 -type f -name report.json | head -n 1 || true)"
  if [[ -z "$nested" ]]; then
    echo "report.json not found in $1" >&2
    exit 1
  fi
  src="$(dirname "$nested")"
fi

mkdir -p "$root/public/data"
for name in "${required[@]}"; do
  if [[ ! -f "$src/$name" ]]; then
    echo "Missing $name in $src" >&2
    exit 1
  fi
  python3 -c "import json,sys; json.load(open(sys.argv[1]))" "$src/$name"
  cp "$src/$name" "$root/public/data/$name"
done

for name in "${optional[@]}"; do
  if [[ -f "$src/$name" ]]; then
    if [[ "$name" == *.json ]]; then
      python3 -c "import json,sys; json.load(open(sys.argv[1]))" "$src/$name"
    fi
    cp "$src/$name" "$root/public/data/$name"
  fi
done

python3 - "$root/public/data/report.json" "$root/public/data/club_page_awards.json" << 'PY'
import json, sys
report = json.load(open(sys.argv[1]))
awards = json.load(open(sys.argv[2]))
archive = report["archive"]
winner = awards.get("ballonDRat", {}).get("winner", "—")
print(
    f"Updated public/data: {archive['matches']} matches, generated {report['generated_at']}, "
    f"Ballon d'Rat {winner}, our quits {archive.get('our_dnf_actual_goals_for')}:{archive.get('our_dnf_actual_goals_against')}, "
    f"opponent quits {archive.get('opp_dnf_actual_goals_for')}:{archive.get('opp_dnf_actual_goals_against')}"
)
PY
