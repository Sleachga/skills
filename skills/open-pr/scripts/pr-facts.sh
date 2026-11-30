#!/usr/bin/env bash
# pr-facts.sh: the facts an evidence-based PR starts from, gathered the same
# way every time so nothing is estimated by eye.
#
#   pr-facts.sh                 current branch against its base
#   pr-facts.sh --base <ref>    current branch against <ref>
#
# The base is, in order: --base, the base of a PR already open for the branch,
# the repo's default branch. Check it: a repo that merges into `develop` has a
# default branch that is the wrong answer.
#
# Prints the head commit, the base, any PR already open for the branch, the PR
# template if the repo has one, the size against the split line, the commits,
# and every changed file with its +/- counts in diff order. Ends with a
# WARNINGS block for anything that has to be dealt with before opening.
#
# Read-only: it never writes to the repo or to GitHub. It makes two network
# reads when it can (gh for an open PR, ls-remote for a stale base); set
# OPEN_PR_OFFLINE=1 to skip both.
#
# The split line defaults to 400 changed lines or 20 files. Override with
# OPEN_PR_SPLIT_LINES / OPEN_PR_SPLIT_FILES when the repo has its own number.
set -euo pipefail

split_lines=${OPEN_PR_SPLIT_LINES:-400}
split_files=${OPEN_PR_SPLIT_FILES:-20}
offline=${OPEN_PR_OFFLINE:-}
base=""
base_from=""

while [ $# -gt 0 ]; do
  case "$1" in
    --base)
      [ $# -ge 2 ] || { echo "pr-facts: --base needs a ref" >&2; exit 2; }
      base=$2; base_from="--base"; shift 2 ;;
    -h|--help)
      sed -n '2,23p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
    *)
      echo "pr-facts: unknown argument: $1" >&2; exit 2 ;;
  esac
done

git rev-parse --is-inside-work-tree >/dev/null 2>&1 || {
  echo "pr-facts: not inside a git repository" >&2; exit 1; }

warnings=()
warn() { warnings+=("$1"); }
is_commit() { git rev-parse --verify --quiet "$1^{commit}" >/dev/null; }

branch=$(git symbolic-ref --quiet --short HEAD || echo "")
head_sha=$(git rev-parse --short HEAD)
head_full=$(git rev-parse HEAD)

# --- a PR already open for this branch ----------------------------------------
pr_line="unknown (gh not available)"
pr_num=""; pr_state=""; pr_head=""; pr_base=""
if [ -n "$offline" ]; then
  pr_line="not checked (offline)"
elif [ -n "$branch" ] && command -v gh >/dev/null 2>&1; then
  if pr=$(gh pr view --json number,url,state,isDraft,headRefOid,baseRefName \
            -q '[.number, .url, .state, (.isDraft|tostring), .headRefOid, .baseRefName] | @tsv' 2>/dev/null); then
    IFS=$'\t' read -r pr_num pr_url pr_state pr_draft pr_head pr_base <<<"$pr"
    draft_note=""; [ "$pr_draft" = "true" ] && draft_note=", draft"
    pr_line="#$pr_num ($pr_state$draft_note, into $pr_base)  $pr_url"
  else
    pr_line="none open for this branch"
  fi
fi

# --- the base -----------------------------------------------------------------
if [ -z "$base" ] && [ "$pr_state" = "OPEN" ] && [ -n "$pr_base" ]; then
  if is_commit "origin/$pr_base"; then base="origin/$pr_base"
  elif is_commit "$pr_base"; then base=$pr_base
  else warn "PR #$pr_num targets '$pr_base', which is not fetched here: run 'git fetch origin $pr_base' and re-run"
  fi
  [ -z "$base" ] || base_from="PR #$pr_num"
fi
if [ -z "$base" ]; then
  base=$(git symbolic-ref --quiet --short refs/remotes/origin/HEAD 2>/dev/null || true)
  if [ -z "$base" ]; then
    for candidate in origin/main origin/master main master; do
      if is_commit "$candidate"; then base=$candidate; break; fi
    done
  fi
  [ -z "$base" ] || base_from="repo default"
fi
[ -n "$base" ] || { echo "pr-facts: cannot find a base branch; pass --base <ref>" >&2; exit 1; }
is_commit "$base" || {
  echo "pr-facts: base '$base' is not a commit here; fetch it or pass --base <ref>" >&2; exit 1; }
merge_base=$(git merge-base "$base" HEAD) || {
  echo "pr-facts: '$base' and HEAD share no history" >&2; exit 1; }

# A stale local copy of the base makes the size and the diff wrong.
case "$base" in
  origin/*)
    if [ -z "$offline" ]; then
      remote_tip=$(GIT_TERMINAL_PROMPT=0 git ls-remote --heads origin "${base#origin/}" 2>/dev/null | cut -f1 || true)
      if [ -n "$remote_tip" ] && [ "$remote_tip" != "$(git rev-parse "$base")" ]; then
        warn "$base is behind the remote: run 'git fetch origin ${base#origin/}' and re-run, or the size and diff here are wrong"
      fi
    fi ;;
esac

echo "head:      $head_sha  ${branch:-(detached HEAD)}"
echo "base:      $base  ($base_from; merge-base $(git rev-parse --short "$merge_base"))"
echo "pr:        $pr_line"

[ -n "$branch" ] || warn "detached HEAD: check out a branch before opening a PR"
if [ -n "$branch" ] && [ "$branch" = "${base#origin/}" ]; then
  warn "you are on the base branch ($branch): branch first"
fi
if [ "$pr_state" = "OPEN" ] && [ "$pr_head" != "$head_full" ]; then
  warn "PR #$pr_num is at ${pr_head:0:7}, local head is $head_sha: evidence and the first pass must be redone for the new commit"
fi
if [ "$base_from" = "repo default" ]; then
  others=$(git for-each-ref --format='%(refname:short)' refs/remotes/origin 2>/dev/null \
             | grep -E '^origin/(develop|dev|staging|next|release/.+)$' | tr '\n' ' ' || true)
  [ -z "$others" ] || warn "base is the repo default, but these also exist: ${others% }. Confirm which branch this PR targets"
fi

# --- the repo's own PR template -----------------------------------------------
root=$(git rev-parse --show-toplevel)
template=""
for t in .github/pull_request_template.md .github/PULL_REQUEST_TEMPLATE.md \
         pull_request_template.md PULL_REQUEST_TEMPLATE.md \
         docs/pull_request_template.md docs/PULL_REQUEST_TEMPLATE.md \
         .github/PULL_REQUEST_TEMPLATE; do
  if [ -e "$root/$t" ]; then template=$t; break; fi
done
echo "template:  ${template:-none}"

# --- size ---------------------------------------------------------------------
numstat=$(git diff --numstat -M "$merge_base" HEAD)
files=0; added=0; deleted=0
if [ -n "$numstat" ]; then
  files=$(printf '%s\n' "$numstat" | wc -l | tr -d ' ')
  added=$(printf '%s\n' "$numstat" | awk '$1 != "-" { s += $1 } END { print s + 0 }')
  deleted=$(printf '%s\n' "$numstat" | awk '$2 != "-" { s += $2 } END { print s + 0 }')
fi
changed=$((added + deleted))
echo "size:      $files files, +$added -$deleted ($changed changed lines; split line is $split_lines lines or $split_files files)"

commits=$(git rev-list --count "$merge_base"..HEAD)
[ "$commits" -gt 0 ] || warn "no commits ahead of $base: there is nothing to open"
if [ "$changed" -gt "$split_lines" ] || [ "$files" -gt "$split_files" ]; then
  warn "over the split line: name the seam where this would split, and say so in the PR"
fi

# --- working tree and remote state --------------------------------------------
dirty=$(git status --porcelain | wc -l | tr -d ' ')
[ "$dirty" -eq 0 ] || warn "$dirty uncommitted or untracked path(s): they are not part of the PR"
if [ -n "$branch" ]; then
  if upstream=$(git rev-parse --abbrev-ref --symbolic-full-name '@{u}' 2>/dev/null); then
    ahead=$(git rev-list --count "$upstream"..HEAD)
    [ "$ahead" -eq 0 ] || warn "$ahead commit(s) not pushed to $upstream"
  else
    warn "branch has no upstream: it has not been pushed"
  fi
fi

# --- commits and files --------------------------------------------------------
echo
echo "commits ($commits):"
git log --reverse --format='  %h %s' "$merge_base"..HEAD

echo
echo "files (diff order):"
if [ -n "$numstat" ]; then
  printf '%s\n' "$numstat" | awk -F '\t' '{
    a = ($1 == "-") ? "bin" : "+" $1
    d = ($2 == "-") ? "bin" : "-" $2
    printf "  %6s %6s  %s\n", a, d, $3
  }'
else
  echo "  (none)"
fi

echo
echo "diff:      git diff $(git rev-parse --short "$merge_base")..$head_sha"

if [ "${#warnings[@]}" -gt 0 ]; then
  echo
  echo "WARNINGS"
  for w in "${warnings[@]}"; do echo "  - $w"; done
fi
