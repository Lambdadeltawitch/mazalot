# Carried lows

Lows from PR review that didn't fit their PR are bundled in backlog TASK-18 (which holds
every open line); new lows land here as they arise and get bundled there. Fold each into
the next same-area PR and tick it in TASK-18 citing that PR. (This file's pre-TASK-18
history is in git.)

## Open

- PR #15 (natal printer tests): nothing runs `natal.main()` through the `hora_note`
  day/hour line or the hour cell — only the circumpolar branch is smoked; add a unit test
  monkeypatching `hora` to raise a plain `ChartError` and checking the note in both spots.
- PR #15 (natal printer): the raw `ChartError` text sits in a Markdown table cell — a `|`
  or newline breaks the table, the note repeats in every shifted row, and the day/hour line
  assumes the note ends with a period; short cell ("no hour (see note)"), full reason once.
- PR #20 round 2 (eclipses printer): reword the local line when the max is below the
  horizon ("max below the horizon (−N°)"), not "visible here: max … −N° up at max".
- PR #20 round 2 (eclipses engine/printer): a hybrid's local central phase is labelled with
  the global type; carry sol_eclipse_when_loc's local-type flag through _matched_local.
- PR #20 round 2 (eclipses tests): pin a hybrid solar type (2031-11-14); add printer cases
  for lunar penumbral, partial-only lunar, moonrise/moonset, solar partial from/until +
  sunrise, negative alt_max, and the end-to-end moonset wording.
- PR #21 round 3 (engine): ingresses() doesn't split steps at stations the way scan_events
  does — a station within one step's motion of a boundary can cross and return unreported
  (documented); fix is ~one extra position() call per step.
- PR #21 round 3 (year): --fast floods the Ingresses section with ~160 Moon rows; leave the
  Moon out of ingresses or say in the help that the flag affects ingresses.
- PR #21 round 3 (year): Lilith(true)'s oscillations print noisy "retrogrades back into"
  lines; node-style wording or exclusion like scan_events' station exclusion.
- PR #21 round 3 (tests): no ChartError-path test for year.main()'s report wrap or
  eclipses.py's E.eclipses wrap; cheap monkeypatch tests, no ephemeris needed.
- PR #22 round 1 (engine): a partial file set (seas_18.se1 present, sepl/semo missing)
  passes ephe_ready() and still dies in a bare traceback at natal_chart (natal.py) or
  transits.py's Positions loop; wrap the calls like eclipses.py/year.py, or extend
  ephe_ready() to the planet/moon files.
- PR #22 round 1 (engine): sky_data calls swe.calc_ut directly and bypasses position()'s
  Moshier check — unreachable from the CLIs today (natal_chart raises first) but a hole
  for public-API callers like the planned MCP server; route through position() or a
  shared retflag check.
- PR #22 round 1 (engine): MAZALOT_EPHE_PATH is used literally; wrap the env read in
  os.path.expanduser so a quoted '~/eph' (or a .env/systemd-set value) works.
- PR #22 round 1 (tests): test_natal_exits_cleanly_without_ephe rebuilds the env dict
  run_py already builds; extract an _env(eph_path) helper.
- PR #24 round 1 (tests): the "skip unless strict, then fail in-body" pair
  (requires_ephe + the pytest.fail guard) repeats across test files; a shared
  conftest.py marker/helper would put it in one place.
- PR #28 round 1 (mcp server): the calendar-edge guard checks hour 0 only, so transits'
  noon escapes as −32603 at the far edge (start=9999-12-31 in Etc/GMT+12 is midnight next
  UT day; runtime-probed). Fix hour-aware `_need_ut_day` (hour=12 transits, hour=0
  eclipses/year), add the far-edge test row, and correct the falsified "the edge cannot
  reach it" comment (mcp_server.py:273-278).
- PR #28 round 1 (mcp server tests): the id-validity docstrings cite JSON-RPC 2.0 ("an id
  is a string or a number"), but the null refusal is MCP's rule ("the ID MUST NOT be
  null"); base JSON-RPC allows null. Name MCP in handle()'s docstring
  (mcp_server.py:504-507) and test_invalid_id_is_invalid_request's
  (tests/test_mcp_server.py:281) so a later reader doesn't "fix" the null case back in.
- PR #39 round 1 (ephe tests): the scryr arm's verify step is never run — every ast1 test
  stubs curl to exit 1, so the branch arm always wins and the scryr arm's sha256-verify +
  mv never executes; reverting that arm to move unverified bytes leaves the tests green
  (the round's mutation canary only reverted the branch arm). Add a case where the stub
  curl writes bad bytes and exits 0 with the branch fetch failing; assert an existing
  final file is untouched and no `*.tmp.*` file is left.
- PR #39 round 1 (ephe tests): `_run_setup_ast1`'s git fixture can fail on the developer's
  global git config — `commit.gpgsign=true` (or a signing `gpg.format`) makes the fixture
  commit fail or prompt. Add `-c commit.gpgsign=false`; `GIT_CONFIG_GLOBAL=/dev/null` +
  `GIT_CONFIG_NOSYSTEM=1` in the subprocess env also shield it from global hooks and
  templates.
- PR #39 round 1 (ephe tests): the parity test compares `ephe_url` and the five hashes
  but not the hard-coded scryr ast1 URL (`https://ephe.scryr.io/ephe/ast1/se01181s.se1`)
  that both scripts carry — a one-file move drifts with CI green, the exact failure mode
  the test prevents; extract and assert equality.
- PR #39 round 1 (cloud setup): with uv present but failing and no python3.11, the chain
  exits `venv: FAILED (uv)` and never tries the plain-python3 fallback that uv-missing
  gets. Deliberate or not, say which in a one-line comment so a later reader doesn't
  treat it as an oversight.
- PR #39 round 1 (ephe tests, nit): the venv stubs ignore their arguments — a broken
  fallback (`python3.11 -m venv` without `--clear`, or the wrong target) still passes;
  have the stubs echo `"$@"` and assert the command line.
- PR #40 round 2 (conftest): `requires_ephe` is dead code — no test imports it anymore;
  delete it or make it the single gate and drop the in-body
  `if not HAS_EPHE: require_ephe()` pairs.
- PR #40 round 2 (conftest): `require_ephe()` never checks `HAS_EPHE` — it always fails
  or skips, only safe behind the caller's guard; move the check inside and call it bare.
- PR #40 round 2 (engine/tests): `sefstars.txt` is not in `ephe_ready()` — with fixstars
  missing, natal exits cleanly mid-report through the sky_data wrap; add it to the gate
  (also lets test_smoke_swe fold onto the shared gate) or narrow the gate claim; no test
  covers a missing `sefstars.txt`.
- PR #40 round 2 (tests, nit): `fake_sky_data`'s 17 positional args and
  `fake_natal_chart`'s index-11 insert depend on field order; keyword/named-field
  construction breaks loudly on a reorder.
- PR #40 round 2 (tests): test_smoke_swe.py:24 hard-codes the default ephe dir in its
  reason text while the shared `EPHE_REASON` interpolates `E.EPHE_PATH` — wrong
  directory named when `MAZALOT_EPHE_PATH` is set.
- PR #42 round 1 (eclipses printer): `round(loc.alt_max)` is computed twice per branch and
  the result is formatted through `:.0f` — `round()` already returns an int, so binding
  `alt = round(loc.alt_max)` once per branch and printing `{alt}°` prints the same digits
  with one value to reason about (eclipses.py:69,71,91,93).
- PR #42 round 1 (eclipses tests): the differing boundary is [−0.5, 0), not the (−0.5, 0)
  the test comment (tests/test_eclipses_printer.py:105) and PR #42's premise P1 claim —
  probed: `round(-0.5)` is `0` while `f"{-0.5:.0f}"` is `"-0"`, so −0.5 itself also
  flipped wording (was "-0° below", now "0° up"). Correct the comment and pin −0.5
  exactly — the banker's-rounding sentinel a `floor(x+0.5)` rewrite would break.
- PR #42 round 1 (natal printer, pre-existing): a whitespace-only `hora_note` passes the
  truthy check but collapses to `""`, printing "…: . The calendar says…"; guard on the
  collapsed note (`if sd.hora_note and sd.hora_note.strip():`) (natal.py:203-206).
- PR #42 round 1 (eclipses tests): the empty-ltype fallback test pins only the both-spans
  branch (eclipses.py:47); the `from` and `until` sites (eclipses.py:49, eclipses.py:51)
  are unpinned — parametrize with `tot_end=0.0` / `tot_begin=0.0`.
- TASK-15 worker round 1 (orrery): other click targets stay keyboard-unreachable because
  they are not rows — the Inspector element-card header `<div class="h click" data-key>`
  (orrery/build/src/ui.js:804) and the SVG wheel groups `g.pt[data-key]` (:297, :541),
  `g.hn[data-house]` (:479) and `polygon.hn[data-house]` (:524); the keydown bridge would
  serve the div once it has a tabindex; the SVG groups need their own pattern.
- PR #29 round 1 (orrery a11y): focusable rows read as plain table rows to screen readers —
  no role or name says "activatable", and `role="button"` on a `tr` would break table
  semantics; options are a real `<button>` in the first cell or an `aria-describedby` hint
  ("Enter opens details") (orrery/build/src/ui.js:634,665,671,678,679).
- PR #29 round 1 (orrery): no `if (ev.repeat) return;` in the row keydown bridge
  (orrery/build/src/ui.js:990) — holding Enter activates the row, focus lands on the
  card's Back button, the next auto-repeat targets that button and fires it, bouncing back
  to the list. Sweep: `git grep -n "addEventListener('keydown'" orrery/build/src/ui.js` →
  3 sites, 1 defective (the Escape handler :1056 is idempotent under repeat; the search
  handler :1257 closes its list on first Enter and its arrow repeats are wanted).
- PR #29 round 1 (orrery a11y): ~30 Tab stops on the aspects tab; a roving tabindex with
  arrow-key navigation inside each row table would keep Tab moving between regions.
- PR #29 round 1 (orrery checks): the pre-public guarantees (no external `<link href>` /
  `<script src>` in the page, `tabindex` on every `class="click"` row, repo URL present)
  live only in scratch gates — extend `orrery/check/` (which already holds the
  ephemeris-comparison scripts) with a small static check script so a regression (font
  link returns, an untabbed row added) goes red.

(Folded from this list: PR #15's scan_events dedupe key, docstring touch caveat and the
polar-houses value pin — shipped in the TASK-10 PR; PR #20 round 2's eclipses-CLI wraps —
shipped in PR #21, all four CLIs parse arguments before the ephemeris gate; PR #21 round
3's fmt aliases and the `_sid` 360.0 fix — shipped in PRs #25/#26 (TASK-14), the
natal.py:24 fmt dedupe declined there (roundings differ by design); PR #26 round 1's
norm360 consolidation (with the `% 12` note and fixture-comment reword) and PR #25
round 1's karakamsa explicit set — shipped in PR #27 (TASK-5); PR #27 round 1's seven
code findings (F1–F7) — shipped in PR #28 (TASK-5 follow-up), F4's allowlist decision
recorded in its PR body; the TASK-15 worker round 1 licence-label low and PR #29 round
1's noopener nit — shipped in the TASK-15 scrub PR; PR #35 review's three doc lows (the
ui.js `:804` ref in TASK-18 and here, the ragged wrap, the task-9:29 backlog voice) —
shipped in PR #36; the scrub PR's backlog-voice low — task-6/7 in PR #34, the
cloud-run-label class in task-5/9/10/14 in PR #35 — closed: the 2026-12-18 sweep across
backlog/tasks for the mechanics phrases (structured ask, owner picked, batched, green
stamp, worker dispatch, "the worker also") found no remaining instances; PR #33
round 1's five pages-workflow lows (the deployed-staleness freshness check — the
pages job's own check at base and ci.yml's rebuild-freshness step in the round-1
commit; the push paths scoping — shipped at base, widened to `orrery/**` in round
1; the permissions split; `persist-credentials: false`; the full v4 pin comments)
— shipped in PR #38; PR #38 round 2's five ephe lows (the pin-parity test, the setup.sh
fetch tests with the ast1 verify-before-move contract fix, the README reword, the
orrery-fresh job, the old-uv fall-through) — shipped in PR #39; PR #40 round 1's
findings (the report-wide transits wrap, natal's with_tz/sky_data/birth_sensitivity
wraps, the EPHE_REASON wording, the decorator-pair drops, the import-mode note, the
~-expansion docs, the shared chart fixture — plus two same-class natal sites the
driver's sweep added) — shipped in PR #40; its round-2 body-staleness low was fixed by
refreshing the merged body; PR #41 round 1's five lows (the `ltype or ev.type` fallback,
the rounded-altitude branch + all four degree formats, the note collapse + punctuation-aware
period, the lunar-ltype keep-decision docstring, the `\btotal \d{2}:\d{2}` asserts + the
self-sourced tolerance comment) — shipped in PR #42.)
