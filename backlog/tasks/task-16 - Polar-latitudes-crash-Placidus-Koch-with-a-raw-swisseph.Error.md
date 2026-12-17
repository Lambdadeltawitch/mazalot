---
id: TASK-16
title: Polar latitudes crash Placidus/Koch with a raw swisseph.Error
status: Done
assignee: []
created_date: '2026-12-17T18:03:00Z'
updated_date: '2026-12-17T18:27:44Z'
labels:
  - engine
  - reports
dependencies: []
priority: medium
ordinal: 16000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The seam accepts any lat in [-90, 90] with any house system, but Placidus and Koch are undefined near the poles: swe.houses(jd, 80.0, 0.0, b'P') raises swisseph.Error (probed 2026-12-17, pyswisseph on the venv 3.11). That error is not a ValueError, so it escapes chart_from_args's contract and crashes transits.py/natal.py with a traceback (they only catch ValueError, transits.py:40). The old CI review hypothesised a silent Porphyry substitution; the probe says this build raises instead — the user-facing failure is the bug. Fix shape is a decision: reject P/K above the polar circles in chart_from_args with a message suggesting E/W/T (which work at the poles), or fold swisseph.Error into the engine error type (TASK-4) and let the printers show it cleanly. Pin with a made-up-data test either way.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 chart_from_args rejects Placidus and Koch with abs(lat) above the polar circles (~66.56 degrees; swe.houses starts failing between 66.555 and 66.562 per the 12-17 bisect probe; reject above 66.55 for margin), with a message noting every other supported system works there (all seven probed ok at 89.9)
- [x] #2 the rejection fires on both paths: direct tool arguments and chart files through load_chart; edge pins at 66.54 accepted / 66.6 rejected, both hemispheres
- [x] #3 natal_chart keeps the TASK-4 wrap as backstop for raw-constructed Charts; the polar test moves to the seam
- [x] #4 folded from PR #12's review: monkeypatch tests for the rise_trans wrap (hora) and the fixstar2_ut/azalt wraps (sky_data); with_tz docstring says ChartError
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Evidence: P and K fail above the polar circle (bisect 66.555-66.562); W/T/B/C/E/O/R all ok at 89.9. TASK-4 already wrapped the runtime error; this adds the seam rejection so MCP callers get a clear rejection at request time. Branch after TASK-4's merge (needs its ChartError).

Landed as PR #13 (merged, main 8b24dc6), suite 121 passed, review PASS with three lows — all three carried to TASK-8's PR (next same-area PR): (1) the fixed 66.55 limit should follow the birth date's obliquity, since swe.houses fails at |lat| >= 90 - true obliquity and obliquity drifts ~0.013 deg/century (a 1900 birth at 66.549 or a medieval chart at 66.5 currently passes the seam and only hits the natal_chart backstop — ChartError either way, no crash); probed: swe.calc_ut(jd, swe.ECL_NUT) returns xx[0] = true obliquity (23.43768 at J2000), xx[1] = mean (23.43928) — the reviewer's [0][0] index is correct, and the margin covers true-vs-mean. (2) an OSError pin for _checked_zone (monkeypatch engine.ZoneInfo). (3) README wording says the exact limit is date-dependent.
<!-- SECTION:NOTES:END -->
