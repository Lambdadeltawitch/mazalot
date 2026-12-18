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
- PR #27 round 1 (mcp server): `tz`/`house_system` echo back through the engine's
  rejection messages — README's "error messages never repeat an argument" is false
  until the two validate up front with `_MSG_TZ`/`_MSG_HOUSE` (finding 1, review
  low but the shipped claim needs it; natural vehicle: the follow-up PR).
- PR #27 round 1 (mcp server): edge-of-calendar `year`/`start` in an east-of-UTC
  zone → OverflowError → -32603 Internal error; mirror `datetime_utc`'s guard or
  bound to the ephemeris range (finding 2).
- PR #27 round 1 (mcp server): a request whose `id` is an object/array/null is
  still executed; JSON-RPC 2.0 wants -32600 before dispatch (finding 3).
- PR #27 round 1 (mcp server): `initialize` echoes any string `protocolVersion`;
  an allowlist of supported legacy revisions is the honest negotiation (finding 4;
  current echo is deliberate per the seyag skill — decide with its text in hand).
- PR #27 round 1 (wrappers): first-run setup stdout goes to the caller's stream —
  for `./mcp-server` the MCP protocol channel; add `>&2` to the two setup lines
  (finding 5).
- PR #27 round 1 (engine): `norm360`'s docstring says "A longitude mod 360…" but
  the function doesn't apply the mod; reword or move the mod inside (finding 6).
- PR #27 round 1 (mcp server): the ephemeris-missing `isError` text embeds the
  absolute `EPHE_PATH`; "run ./mcp-server; it fetches them" suffices (finding 7).

(Folded from this list: PR #15's scan_events dedupe key, docstring touch caveat and the
polar-houses value pin — shipped in the TASK-10 PR; PR #20 round 2's eclipses-CLI wraps —
shipped in PR #21, all four CLIs parse arguments before the ephemeris gate; PR #21 round
3's fmt aliases and the `_sid` 360.0 fix — shipped in PRs #25/#26 (TASK-14), the
natal.py:24 fmt dedupe declined there (roundings differ by design); PR #26 round 1's
norm360 consolidation (with the `% 12` note and fixture-comment reword) and PR #25
round 1's karakamsa explicit set — shipped in PR #27 (TASK-5).)
