# Carried lows

Lows from PR review that didn't fit their PR are bundled in backlog TASK-18 (which holds
every open line); new lows land here as they arise and get bundled there. Fold each into
the next same-area PR and tick it in TASK-18 citing that PR. (This file's pre-TASK-18
history is in git.)

## Open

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
- PR #43 round 1 (year): the --fast help's "(the Transits section only — the Moon stays out of
  Ingresses)" reads as excluding all four bodies from Ingresses, but Sun, Mercury and Venus do
  appear there; reword to "include Sun, Moon, Mercury, Venus (the Moon only in Transits, not
  Ingresses)" (year.py:85-89).
- PR #43 round 1 (engine tests): test_sky_data_raises_on_moshier_fallback reaches only the trop
  site (the comprehension raises first) — venus_sun and superior are covered by the class-level
  canary only; per-site pins: a counting fake keeps SWIEPH for the first 10 calls (trop) and
  strips it from call 11 (venus_sun's Venus) and 13 (superior) — deterministic with the flat
  fake, whose zero speed makes the while loop exit immediately (tests/test_engine_errors.py:292).
- PR #43 round 1 (engine tests): test_ingresses_ignores_speed_flips_of_node_and_mean_lilith's
  docstring says the mean node and mean Lilith "have speed-sign flips that are not stations" —
  their mean motions never flip sign (the node is always retrograde, mean Lilith always
  direct); the exclusion is defensive and the test's flip is manufactured. Say that, so it is
  not read as an astronomical claim (tests/test_transits_units.py:310).
- PR #43 round 1 (engine, optional): the station split's bisect locates the station on tropical
  speed while the boundary test runs sidereal — the ayanamsa rate (~1.4e-4 °/day) nudges the
  turnaround by an amount bisect's precision already swallows (the "known only to bisect's
  precision" limit, engine.py:735); naming it there is optional, no output change.
- PR #44 round 1 (mcp): the tool read hour is defined twice — `_validate`'s
  `12 if tool == "mazalot_transits" else 0` (mcp_server.py:283) and the `hour=12`/`hour=0`
  literals at the `_when`/year call sites (mcp_server.py:382, :399, :409) — a later change to
  one tool's hour that misses the validator silently re-opens the −32603 bug; put the hour in
  one table both read.
- PR #44 round 1 (mcp, pre-existing): scan windows that run past the calendar's end still fail
  as internal errors — the guard checks the start moment only; `start=9999-12-31 tz=UTC
  days=60` scans past 9999-12-31 and any event found there raises through `dt_of`/`_iso`
  (engine.py:363) as −32603 instead of a bad-argument refusal. (The reviewer asked for a
  backlog task; it rides here as a same-area low.)
- PR #44 round 1 (mcp, nit): the divergence comment at mcp_server.py:414 is 154 characters —
  the file's longest line by far; wrap it onto two lines above the "ingresses" entry.
- PR #44 round 1 (mcp tests, optional): no eclipses far-edge test (start=9999-12-31 at
  midnight in Etc/GMT+12 should be ACCEPTED) — a cheap pin that eclipses kept hour 0.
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
self-sourced tolerance comment) — shipped in PR #42; PR #15's two natal-printer lows
(the hora_note day/hour test, the table-cell shape), PR #20 round 2's three eclipses
lows (the below-horizon reword, the local-type carry-through, the hybrid and
printer-case pins), PR #21 round 3's ChartError-path tests, PR #22 round 1's three
shipped engine/tests lows (the partial-file-set ephe_ready widening, the ~-expansion,
the _env helper) and PR #24's shared-conftest low — shipped in PRs #40/#41; PR #21
round 3's Lilith(true) yo-yo wording — not confirmed: Lilith(true) has been in
UNTRACKED since the first shared-engine commit (75b752c), so no surface ever printed
its ingresses (movers() filters it); PR #43's three carried lows (the ingresses
station split, the year --fast Moon flood, the sky_data Moshier routing) — shipped
in PR #43, whose round-1 review's four remaining lows are the new Open lines above,
and whose stale Open bullet for the PR #21 round-3 ChartError-path tests (already
cited above as shipped in PRs #40/#41) is dropped here.)
