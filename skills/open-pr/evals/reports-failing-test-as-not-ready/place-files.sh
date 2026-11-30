#!/usr/bin/env bash
# Builds the fixture as a real git repo in the current directory: `main` holds
# files/before, the feature branch adds files/after on top.
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
git init -q -b main .
git config user.name "Fixture Author"
git config user.email "fixture@example.com"
cp -R "$here/files/before/." .
git add -A
git commit -q -m "chore: baseline"
git switch -q -c feat/duration-hours
cp -R "$here/files/after/." .
git add -A
git commit -q -m "feat(duration): show hours for long durations" -m "All tests passing."
