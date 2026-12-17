---
id: TASK-11
title: Surface ephemeris fallback in position()
status: Done
assignee: []
created_date: '2026-12-17T17:03:00Z'
updated_date: '2026-12-17T23:40:00Z'
labels:
  - engine
dependencies: []
priority: low
ordinal: 11000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
position() silently falls back to the Moshier ephemeris when the data files are missing. Surface the fallback (error or explicit mode) so callers know their positions come from a lower-precision path.
<!-- SECTION:DESCRIPTION:END -->

## Implementation notes
<!-- SECTION:NOTES:BEGIN -->
Shipped in PR #22 (rebase merge ded5c9e, 2026-12-17): position() names calc_ut's retflag and raises ChartError when FLG_SWIEPH is absent — the silent fallback was probed at base first (empty dir: `swieph=False moseph=True`, no raise), so the dropped bit is the proven detector. One check covers every longitude path routed through position(); a partial file set (seas present, sepl/semo missing) can still traceback at the printers — carried (PR #22 round 1). sky_data bypasses the check via direct calc_ut — carried too; both live in next-pr-lows.md / TASK-18.
<!-- SECTION:NOTES:END -->
