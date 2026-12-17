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

Closed by the TASK-16 polar-seam PR (engine area, 2026-12-17): PR #12's four lows — the rise_trans finding went to TASK-8's notes; the wrap-test gap and the with_tz docstring, the body-id position() message and the duplicated houses-label f-string folded in — and PR #11's two engine lows — the `_checked_zone` OSError catch and the load_chart unknown-tz path pin. PR #11's third item (HOUSE_NAMES display-name capitalisation) stays declined: those strings are the printers' display names and matching is case-insensitive, so a change would only touch the printed header.

From the CI review of PR #13 (claude-review, three lows; fold into TASK-8's PR, next engine-area PR):

- `engine.py` `POLAR_HOUSE_LAT = 66.55` is fixed, but the real limit moves with the date: swe.houses fails at |lat| ≥ 90° − true obliquity, and obliquity drifts ~0.013°/century (1900 ≈ 66.548, year 1000 ≈ 66.43). A 1900 birth at 66.549 passes the seam and only hits the natal_chart backstop (ChartError either way, no crash). Fix: derive the limit from `swe.calc_ut(jd, swe.ECL_NUT)` (xx[0] = true obliquity, probed; no ephemeris files needed) and pin the date-dependence (lat 66.5 at year 1000 rejected, at 2000 accepted); fix the README wording. (area: engine seam)
- `engine.py` `_checked_zone` — the new OSError catch has no test; pin it by monkeypatching `engine.ZoneInfo` to raise OSError. (area: engine seam, test coverage)
- `docs/local/next-pr-lows.md` — "stays declined as recorded above" pointed at text the PR deleted; fixed in the same session (decline reason folded inline, this line supersedes).
