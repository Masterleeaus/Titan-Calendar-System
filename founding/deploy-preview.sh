#!/usr/bin/env bash
# Infinite Horizon: publish only the approved static founding HTML.
set -Eeuo pipefail
umask 077
[[ "$(id -u)" != 0 ]] || { echo "Run as the DirectAdmin hosting user, not root." >&2; exit 1; }
[[ $# == 1 ]] || { echo "Usage: bash deploy-preview.sh /absolute/document/root" >&2; exit 2; }
root=$(realpath -e -- "$1")
home=$(realpath -e -- "$HOME")
[[ -d "$root" && -w "$root" && "$root" == "$home/"* ]] || { echo "Choose a writable dedicated document root under your home directory." >&2; exit 2; }
state="$HOME/.local/state/infinite-horizon-founding"
mkdir -p -- "$state"
exec 9>"$state/deploy.lock"
flock -n 9 || exit 0
# Owner-controlled hold; cron must not undo a manual rollback.
[[ ! -e "$state/paused" ]] || exit 0
if [[ -f "$state/document-root" ]] && [[ "$(cat "$state/document-root")" != "$root" ]]; then
  echo "Document root differs from previously configured destination; refusing." >&2
  exit 2
fi
target="$root/index.html"
[[ ! -L "$target" && ( ! -e "$target" || -f "$target" ) ]] || { echo "Unsafe index path." >&2; exit 2; }
repo=https://github.com/Masterleeaus/Titan-Calendar-System.git
sha=$(timeout 30s git ls-remote --exit-code "$repo" refs/heads/deploy-founding | awk '{print $1}')
[[ "$sha" =~ ^[0-9a-f]{40}$ ]] || { echo "Invalid release ref." >&2; exit 1; }
tmp=$(mktemp "$root/.ih-preview.XXXXXXXX")
trap 'rm -f -- "$tmp"' EXIT
curl --proto '=https' --proto-redir '=https' --fail --silent --show-error --location --connect-timeout 10 --max-time 40 --max-filesize 1048576 "https://raw.githubusercontent.com/Masterleeaus/Titan-Calendar-System/$sha/founding/index.html" -o "$tmp"
[[ -s "$tmp" && $(wc -c < "$tmp") -le 1048576 ]] || { echo "Invalid page size." >&2; exit 1; }
grep -Fqi '<!doctype html' "$tmp"
grep -Fq 'Infinite Horizon' "$tmp"
grep -Fq 'id="calendar"' "$tmp"
grep -Fqi '</html>' "$tmp"
if [[ -f "$target" ]] && cmp -s "$tmp" "$target"; then
  printf '%s\n' "$root" > "$state/document-root"
  printf '%s\n' "$sha" > "$state/current-sha"
  exit 0
fi
if [[ -f "$target" ]]; then
  cp -p -- "$target" "$state/previous.html"
  if [[ -f "$state/current-sha" ]]; then
    cp -- "$state/current-sha" "$state/previous-sha"
  else
    rm -f -- "$state/previous-sha"
  fi
fi
chmod 0644 "$tmp"
mv -fT -- "$tmp" "$target"
printf '%s\n' "$root" > "$state/document-root"
printf '%s\n' "$sha" > "$state/current-sha"
printf '%s Published %s\n' "$(date -Is)" "$sha"
