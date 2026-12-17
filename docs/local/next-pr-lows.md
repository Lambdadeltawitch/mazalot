# Carried lows

Lows from PR review that didn't fit the PR; fold each into the next same-area PR and close it citing that PR (source: fresh-context review of PR #4, tests + cloud suite).

- `.claude/cloud/setup.sh` — the venv-reuse path never checks the venv's python version against requirements; a stale venv self-reports only through later import or install failures. (area: cloud setup)
- `.claude/cloud/setup.sh` — a truncated ephemeris download passes the `[ -s ]` existence check; only `se01181s.se1` gets a sha256 check. (area: cloud setup; the wrappers have the same shape)

From Deck's PR #5 review (source: Deck, 12-17):

- `.github/workflows/ci.yml` — `push: ['**']` plus `pull_request` runs the suite twice per PR push; limit push to `main` unless branch runs without a PR are wanted. (area: CI)
- `.github/dependabot.yml` — confirm the pip entry actually picks up `requirements-dev.txt` from `/` after the first Monday run; Dependabot's requirements-file matching may need the exact filename. (area: CI, watch item)

From the CI review of PR #2 (claude-review, lows; fold into the next ci.yml-touching PR):

- `.github/workflows/assign-author.yml` — the `ready_for_review` trigger is redundant (`opened` already fires for drafts; it only covers a re-assignment edge). Drop it or comment why it stays. (area: CI)
- `.github/workflows/assign-author.yml` — optional `concurrency: assign-author-${{ number }}` group would spare duplicate runs on back-to-back events; the API is idempotent, so runner time is the only cost. (area: CI, optional)

From the CI review of PR #12 (claude-review, lows; TASK-8's rise_trans finding went to TASK-8's notes, the wrap-test gap and the with_tz docstring fold into TASK-16's PR):

- `engine.py` `position()` — the wrap message names the body by numeric id ("body 0"); a `swe.get_planet_name` (or BODIES/POINTS reverse) lookup would read better; the test pins "body 0". (area: engine errors)
- `engine.py` `natal_points`/`natal_chart` — the `HOUSE_NAMES.get(...) at latitude ...` f-string is duplicated; a shared message helper would keep them in step. (area: engine errors, nit)

From the CI review of PR #11 (claude-review, all lows; fold into TASK-4's error-type PR, engine.py area):

- `engine.py` `_checked_zone` — add `OSError` to the caught tuple: on some CPython builds before the zoneinfo fix (gh-85702), `ZoneInfo('America')` raised `OSError`, not `ZoneInfoNotFoundError`; 3.11 here raises the latter (probed 12-17), older 3.10.x may not.
- `tests/test_chart_io.py` — pin that `load_chart`'s unknown-timezone error still carries the file path (the CI review suggested it so nobody "fixes" the code to match the PR body's first wrong claim; `engine.py:231-233` is the re-wrap).
- `engine.py` `HOUSE_NAMES` — display-name capitalisation is mixed (`equal`/`whole sign` vs `Koch`); declined for now: these are the printers' display strings, and matching is case-insensitive, so only the printed header would change.
