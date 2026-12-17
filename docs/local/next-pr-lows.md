# Carried lows

Lows from PR review that didn't fit the PR; fold each into the next same-area PR and close it citing that PR (source: fresh-context review of PR #4, tests + cloud suite).

- `.claude/cloud/setup.sh` — the venv-reuse path never checks the venv's python version against requirements; a stale venv self-reports only through later import or install failures. (area: cloud setup)
- `.claude/cloud/setup.sh` — a truncated ephemeris download passes the `[ -s ]` existence check; only `se01181s.se1` gets a sha256 check. (area: cloud setup; the wrappers have the same shape)

From Deck's PR #5 review (source: Deck, 12-17):

- `.github/workflows/ci.yml` — `push: ['**']` plus `pull_request` runs the suite twice per PR push; limit push to `main` unless branch runs without a PR are wanted. (area: CI)
- `.github/dependabot.yml` — confirm the pip entry actually picks up `requirements-dev.txt` from `/` after the first Monday run; Dependabot's requirements-file matching may need the exact filename. (area: CI, watch item)
