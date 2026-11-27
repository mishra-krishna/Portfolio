#!/usr/bin/env bash
set -euo pipefail
umask 022
host=${1:?pass the Pi SSH host}
root=${2:?pass the Pi release directory}
# SSH runs a remote shell. Restrict its two caller-supplied arguments.
[[ $host =~ ^[a-zA-Z0-9_][a-zA-Z0-9_.@-]*$ && $root =~ ^/[a-zA-Z0-9_./-]+$ && $root != / ]] || exit 2
cd "$(dirname "$0")/.."
stage=$(mktemp -d)
trap 'rm -rf -- "$stage"' EXIT
python3 -m unittest discover -s tests
python3 build.py --output "$stage/public" --pi
tar -C "$stage/public" --exclude=.portfolio-build -cf - . |
  ssh -o BatchMode=yes "$host" "sh -c '$(sed "s/'/'\\\\''/g" scripts/activate-release.sh)' sh '$root'"
