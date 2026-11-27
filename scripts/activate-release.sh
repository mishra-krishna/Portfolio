#!/bin/sh
# Run on the Pi with the prepared public build on stdin as a tar archive.
set -eu
umask 022
root=${1:?pass the absolute release directory}
case "$root" in /*) ;; *) echo "Use an absolute release directory" >&2; exit 2 ;; esac
mkdir -p "$root/releases"
cd "$root"
exec 9>.portfolio-release.lock
flock 9
for name in current previous; do
  if [ -e "$name" ] && [ ! -L "$name" ]; then
    echo "$root/$name already exists as a regular file or directory" >&2
    exit 1
  fi
done
release=$(mktemp -d "releases/$(date -u +%Y%m%dT%H%M%SZ)-XXXXXX")
# Only the locally generated public archive is sent by deploy-pi.sh.
tar --extract --no-same-owner --directory="$release"
chmod -R a+rX "$release"
for page in index.html blog/index.html skills/redis/index.html assets/krishna-misra-resume.pdf; do
  test -s "$release/$page" || { echo "Incomplete release: $page" >&2; exit 1; }
done
temp_links=$(mktemp -d .links-XXXXXX)
trap 'rmdir "$temp_links"' EXIT
if [ -L current ]; then
  ln -s "$(readlink current)" "$temp_links/previous"
  mv -Tf "$temp_links/previous" previous
fi
ln -s "$release" "$temp_links/current"
mv -Tf "$temp_links/current" current
echo "Serving $root/$release via $root/current"
