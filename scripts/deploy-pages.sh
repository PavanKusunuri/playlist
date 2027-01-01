#!/usr/bin/env bash
# Builds the client and publishes it to the gh-pages branch, which GitHub Pages serves.
# Needs client dependencies installed and permission to push. Never rewrites history.
set -euo pipefail

root="$(git rev-parse --show-toplevel)"
cd "$root/client"
# The public site always runs on browser storage: it has no API to talk to.
VITE_DATA_SOURCE=local npm run build
touch dist/.nojekyll # serve the files as they are, without Jekyll

site="$(mktemp -d)/site"
if git ls-remote --exit-code --heads origin gh-pages >/dev/null; then
  git fetch origin gh-pages
  git worktree add -B gh-pages "$site" FETCH_HEAD
else
  git worktree add --orphan -b gh-pages "$site"
fi
trap 'git -C "$root" worktree remove --force "$site"' EXIT

find "$site" -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
cp -a dist/. "$site/"
git -C "$site" add -A

if git -C "$site" diff --cached --quiet; then
  echo "Nothing changed: the site is already up to date."
else
  git -C "$site" commit -m "${DEPLOY_MESSAGE:-Deploy $(git -C "$root" rev-parse --short HEAD)}"
  git -C "$site" push origin gh-pages
fi
