#!/usr/bin/env bash
# Sync upstream penpot/penpot changes into the fork's develop branch.
#
# Usage:
#   ./deploy/sync-upstream.sh           # fetch upstream and merge into develop
#   ./deploy/sync-upstream.sh --rebase  # fetch upstream and rebase develop
#
# Requirements:
#   git remote upstream -> https://github.com/penpot/penpot.git
#   git remote origin   -> https://github.com/<you>/penpot.git
set -euo pipefail

cd "$(dirname "$0")/.."

if ! git remote get-url upstream >/dev/null 2>&1; then
  echo "Adding upstream remote..."
  git remote add upstream https://github.com/penpot/penpot.git
fi

if ! git remote get-url origin >/dev/null 2>&1; then
  echo "origin remote is missing" >&2
  exit 1
fi

MODE="merge"
if [[ "${1:-}" == "--rebase" ]]; then
  MODE="rebase"
fi

echo "==> Fetching upstream/develop and origin/develop..."
git fetch upstream --prune
git fetch origin --prune

echo "==> Switching to develop..."
git checkout develop
git pull --ff-only origin develop || true

STAMP="$(date +%Y%m%d-%H%M%S)"
BACKUP_BRANCH="backup/pre-sync-${STAMP}"
git branch "$BACKUP_BRANCH"

echo "==> Syncing upstream/develop (${MODE})..."
if [[ "$MODE" == "rebase" ]]; then
  if ! git rebase upstream/develop; then
    echo "Rebase conflict. Resolve conflicts, run 'git rebase --continue', then push." >&2
    echo "Your pre-sync branch is: ${BACKUP_BRANCH}" >&2
    exit 1
  fi
else
  if ! git merge --no-edit upstream/develop; then
    echo "Merge conflict. Resolve conflicts, commit, then run 'git push origin develop'." >&2
    echo "Your pre-sync branch is: ${BACKUP_BRANCH}" >&2
    exit 1
  fi
fi

echo "==> Pushing develop to origin..."
git push origin develop

echo "==> Done. Backup branch: ${BACKUP_BRANCH}"
git log --oneline -5
