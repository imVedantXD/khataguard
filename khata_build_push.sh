#!/usr/bin/env bash
# =====================================================================
# KhataGuard — BUILD + PACKAGE ZIP + PUSH TO GITHUB (one script)
# Usage:
#   export GITHUB_USER="your-user"
#   export GITHUB_TOKEN="ghp_xxx"        # fine-grained PAT, repo scope
#   export GITHUB_REPO="khataguard"
#   export VERSION="1.0.0"
#   bash khata_build_push.sh
# =====================================================================
set -euo pipefail

GITHUB_USER="${GITHUB_USER:-YOUR_GITHUB_USER}"
GITHUB_REPO="${GITHUB_REPO:-khataguard}"
GITHUB_TOKEN="${GITHUB_TOKEN:-}"
VERSION="${VERSION:-1.0.0}"
GIT_NAME="${GIT_NAME:-KhataGuard}"
GIT_EMAIL="${GIT_EMAIL:-team@khataguard.app}"

cd "$(dirname "$0")"            # run from the project root (this script's folder)
echo "▶ Working dir: $(pwd)"

echo "▶ [1/5] Install dependencies"
npm install --no-audit --no-fund

echo "▶ [2/5] Production build (Vite -> dist/)"
npm run build

echo "▶ [3/5] Package clean zip (source + dist/)"
python3 make_khata_zip.py "$(pwd)" "$VERSION"

echo "▶ [4/5] Git commit"
git config user.email "$GIT_EMAIL"
git config user.name  "$GIT_NAME"
git add -A
git commit -m "build: KhataGuard v${VERSION} — production bundle + clean package" \
  || echo "(nothing new to commit)"

echo "▶ [5/5] Push to GitHub"
if [ -z "$GITHUB_TOKEN" ]; then
  echo "⚠ GITHUB_TOKEN not set — skipping push. Set it and re-run step 5, or run:"
  echo "   git remote add origin https://github.com/${GITHUB_USER}/${GITHUB_REPO}.git"
  echo "   git push -u origin main"
else
  REMOTE="https://${GITHUB_USER}:${GITHUB_TOKEN}@github.com/${GITHUB_USER}/${GITHUB_REPO}.git"
  git remote set-url origin "$REMOTE" 2>/dev/null || git remote add origin "$REMOTE"
  git branch -M main
  git push -u origin main
fi

echo "✅ Done. Zip: ../KhataGuard-v${VERSION}.zip"
