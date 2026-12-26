#!/bin/sh
# Smoke-test the commit format in a disposable local Git repository.
set -eu
root=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
hook="$root/templates/hooks/commit-msg"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT HUP INT TERM
cd "$tmp"
git init -q -b main
git -c user.name=Test -c user.email=test@example.invalid commit --allow-empty -qm initial
check()
{
    branch=$1
    expectation=$2
    message=$3
    git switch -q -C "$branch"
    printf '%b\n' "$message" > "$tmp/message"
    if sh "$hook" "$tmp/message" > "$tmp/result" 2>&1; then
        actual=pass
    else
        actual=fail
    fi
    if [ "$actual" != "$expectation" ]; then
        printf 'Expected %s on %s, got %s: %s\n' "$expectation" "$branch" "$actual" "$message" >&2
        cat "$tmp/result" >&2
        exit 1
    fi
}
check main pass 'chore: setup\n\n- added configuration'
check main fail 'chore: setup'
check development pass 'chore: candidate version\n\n- updated candidate version'
check development fail 'chore: candidate version'
check sprint/01-example pass 'feat: login page\n\n- added login form'
check sprint/01-example fail 'feat: login page'
check sprint/01-example pass 'feat: login page (CAT-42)\n\n- added login form'
check delivery/01-example pass 'fix: crash on launch (CAT-42)\n\n- fixed launch crash'
check delivery/01-example fail 'fix: crash on launch (CAT-42)'
check delivery/01-example fail 'fix: crash on launch (CAT-42)\n\n- fix crash'
check delivery/01-example fail 'feat: add login (CAT-42)\n\n- added login form'
check delivery/01-example fail 'fix: crash (CAT-42)\n\n- fixed startup\nCo-authored-by: Test'
check delivery/01-example fail 'fix: crash (CAT-42)\n\n- fixed startup.'
check feat/CAT-42-login-page pass 'feat: login page (CAT-42)'
check feat/login-page pass 'feat: login page'
check feat/login-page fail 'bad message'
printf 'Commit hook: 16 cases passed\n'
