#!/usr/bin/env bash
# Publishes dist/ to the gh-pages branch of the site repository: one new commit whose tree is dist/ exactly, on top of
# the current gh-pages, pushed with a normal (fast-forward) push. Never a force push: if gh-pages moved while this ran,
# the push is refused and nothing is overwritten; run the script again.
# It does not build: run npm run build first (see DEPLOY.md). Pushes over HTTPS through gh (credential helper), not SSH.
#
#   scripts/publish-pages.sh            publish
#   DRY_RUN=1 scripts/publish-pages.sh  prepare the commit, print where it is, push nothing
#   COMMIT_TRAILER="..."                 a line added to the commit message (optional)
set -euo pipefail

REPO="${PAGES_REPO:-mim-programing-lang/mim-programing-lang.github.io}"
URL="https://github.com/$REPO.git"
root="$(cd "$(dirname "$0")/.." && pwd)"
dist="$root/dist"

[ -f "$dist/index.html" ] || { echo "No dist/index.html: build first (npm run build)." >&2; exit 1; }
# The domain linked in the Pages settings is the CNAME file at the root of gh-pages. It comes from public/CNAME and
# must be in every publish, or GitHub unlinks the domain.
[ -s "$dist/CNAME" ] || { echo "No dist/CNAME: restore public/CNAME (one line, the domain), then build. Without it the domain is unlinked." >&2; exit 1; }
domain="$(tr -d '[:space:]' < "$dist/CNAME")"
SITE_URL="${SITE_URL:-https://$domain}"
# The built site must be for this address, not a preview address.
grep -q "rel=\"canonical\" href=\"$SITE_URL/\"" "$dist/index.html" || { echo "dist/ was built for an address other than $SITE_URL (SITE_URL at build time)." >&2; exit 1; }

login="$(gh api user --jq .login)"
id="$(gh api user --jq .id)"
export GIT_AUTHOR_NAME="$login" GIT_AUTHOR_EMAIL="$id+$login@users.noreply.github.com"
export GIT_COMMITTER_NAME="$login" GIT_COMMITTER_EMAIL="$id+$login@users.noreply.github.com"

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
cp -a "$dist/." "$tmp/"
# _headers is for a host that reads it (Cloudflare); GitHub Pages does not. CNAME stays.
rm -f "$tmp/_headers"
touch "$tmp/.nojekyll"

git -C "$tmp" init -q -b gh-pages
git -C "$tmp" add -A
tree="$(git -C "$tmp" write-tree)"
msg="The built site ($(date -u +%Y-%m-%d))"

# The parent is the current gh-pages, so the push is a fast-forward. No gh-pages yet: the first commit has no parent.
if git -C "$tmp" fetch -q "$URL" gh-pages 2>/dev/null; then
  parent="$(git -C "$tmp" rev-parse FETCH_HEAD)"
  if [ "$(git -C "$tmp" rev-parse "$parent^{tree}")" = "$tree" ]; then
    echo "gh-pages already holds exactly this dist/ ($parent). Nothing to publish."
    exit 0
  fi
  commit="$(git -C "$tmp" commit-tree "$tree" -p "$parent" -m "$msg" ${COMMIT_TRAILER:+-m "$COMMIT_TRAILER"})"
else
  parent=""
  commit="$(git -C "$tmp" commit-tree "$tree" -m "$msg" ${COMMIT_TRAILER:+-m "$COMMIT_TRAILER"})"
fi
git -C "$tmp" update-ref refs/heads/gh-pages "$commit"

if [ -n "${DRY_RUN:-}" ]; then
  trap - EXIT
  echo "Commit $commit ready in $tmp ($(git -C "$tmp" ls-files | wc -l) files; parent ${parent:-none}). Nothing was pushed."
  exit 0
fi
git -C "$tmp" push -q "$URL" "$commit:refs/heads/gh-pages"
echo "Pushed gh-pages $commit (parent ${parent:-none}) to $REPO."
