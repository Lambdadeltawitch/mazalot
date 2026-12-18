---
id: TASK-3
title: Chart validating constructor
status: Done
assignee: []
created_date: '2026-12-17T17:02:00Z'
updated_date: '2026-12-18T22:10:05Z'
labels:
  - engine
  - mcp
dependencies: []
priority: medium
ordinal: 3000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
A validating Chart constructor for external tool arguments: latitude and longitude ranges, house-letter whitelist, timezone validation, UTC offset conversion. Prerequisite for the MCP server.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 chart_from_args(name, datetime_utc, lat, lon, house_system, tz) builds a Chart from external tool arguments or raises a user-facing ValueError (PR #11; still engine.py:273 on main)
- [x] #2 lat outside [-90, 90] and lon outside [-180, 180] raise, message names the range; NaN/inf rejected; edges inclusive (PR #11, pinned by tests; suite green on main)
- [x] #3 house system matched by name or single letter, case-insensitive; absent/empty -> P; anything else raises listing the supported systems (no first-letter cutting: it landed the wrong system — "Polich-Page" to P, "Krusinski" to K) (PR #11, review fixes in f06cc9f)
- [x] #4 datetime_utc keeps the TASK-2 rule (offset converted to UT, naive read as UT) and accepts a trailing Z as UTC on Python 3.10 too; calendar overflow -> ValueError (PR #11; OverflowError caught in f06cc9f)
- [x] #5 tz validated like with_tz (unknown or non-string -> ValueError) (PR #11)
- [x] #6 load_chart delegates to chart_from_args, so a chart file with an out-of-range coordinate or off-whitelist letter raises the same error (PR #11; load_chart at engine.py:307 delegates)
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Grounding: swe.houses silently treats an unknown letter as Placidus (probed b'Q'/b'X' -> 12 cusps, b'G' -> 36 Gauquelin cusps), so today a typo'd letter is silently wrong; G would also break placidus_house (assumes 12 cusps). Error type stays ValueError; TASK-4 re-homes it.
<!-- SECTION:NOTES:END -->
