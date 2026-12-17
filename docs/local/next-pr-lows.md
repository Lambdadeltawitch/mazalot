# Carried lows

Lows from PR review that didn't fit the PR; fold each into the next same-area PR and close it citing that PR (source: fresh-context review of PR #4, tests + cloud suite).

- `.claude/cloud/setup.sh` — the venv-reuse path never checks the venv's python version against requirements; a stale venv self-reports only through later import or install failures. (area: cloud setup)
- `.claude/cloud/setup.sh` — a truncated ephemeris download passes the `[ -s ]` existence check; only `se01181s.se1` gets a sha256 check. (area: cloud setup; the wrappers have the same shape)
