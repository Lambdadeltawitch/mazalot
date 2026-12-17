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
- PR #20 round 2 (eclipses CLI): ChartError/ValueError from with_tz, --date parsing and
  E.eclipses surface as tracebacks; wrap like load_chart; transits.py same pattern, fix both.
- PR #20 round 2 (eclipses printer): reword the local line when the max is below the
  horizon ("max below the horizon (−N°)"), not "visible here: max … −N° up at max".
- PR #20 round 2 (eclipses engine/printer): a hybrid's local central phase is labelled with
  the global type; carry sol_eclipse_when_loc's local-type flag through _matched_local.
- PR #20 round 2 (eclipses tests): pin a hybrid solar type (2031-11-14); add printer cases
  for lunar penumbral, partial-only lunar, moonrise/moonset, solar partial from/until +
  sunrise, negative alt_max, and the end-to-end moonset wording.

(Folded from this list: PR #15's scan_events dedupe key, docstring touch caveat and the
polar-houses value pin — shipped in the TASK-10 PR.)
