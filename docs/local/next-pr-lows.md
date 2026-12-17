# Carried lows

Lows from PR review that didn't fit their PR are bundled in backlog TASK-18 (which holds
every open line); new lows land here as they arise and get bundled there. Fold each into
the next same-area PR and tick it in TASK-18 citing that PR. (This file's pre-TASK-18
history is in git.)

## Open

- PR #15 (engine, scan_events): the `last_hit` dedupe keys on the target longitude float,
  so two natal points resolving to the same target (`nA + 60 == nB - 60`, or duplicate
  longitudes) drop the second distinct hit within `BISECT_TIME_EPS`; key on
  `(nname, aname, sgn)` instead.
- PR #15 (natal printer tests): nothing runs `natal.main()` through the `hora_note`
  day/hour line or the hour cell — only the circumpolar branch is smoked; add a unit test
  monkeypatching `hora` to raise a plain `ChartError` and checking the note in both spots.
- PR #15 (natal printer): the raw `ChartError` text sits in a Markdown table cell — a `|`
  or newline breaks the table, the note repeats in every shifted row, and the day/hour line
  assumes the note ends with a period; short cell ("no hour (see note)"), full reason once.
- PR #15 (engine docstring): `scan_events`' "or touch it exactly" should say the station
  touch is caught only at float-exact equality of `diff(position(t_station), target)`.
- PR #15 (tests): `test_seam_rejects_polar_houses` loosened to `66\.\d{3}` — restore a
  value pin (`66\.55\d`).
