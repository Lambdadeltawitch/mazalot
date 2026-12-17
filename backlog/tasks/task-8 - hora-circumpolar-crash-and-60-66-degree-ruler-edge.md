---
id: TASK-8
title: hora() circumpolar crash and 60-66 degree ruler edge
status: In Progress
assignee: []
created_date: '2026-12-17T17:03:00Z'
updated_date: '2026-12-17T18:27:32Z'
labels:
  - engine
  - tests
dependencies: []
priority: medium
ordinal: 8000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Seed-era numerical edges: hora() crashes for circumpolar latitudes and misbehaves where the planetary-day ruler logic hits the 60-66 degree band. Pin both with tests, then fix.
<!-- SECTION:DESCRIPTION:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
CI review of PR #12 (2026-12-17) independently confirmed the circumpolar mechanism: swe.rise_trans does NOT raise when the Sun is circumpolar - it returns res == -2 and tret[0] == 0.0, so after TASK-4's wrap hora() still produces nonsense quietly (rise/sset/nxt all 0.0-driven). The fix must CHECK that return flag, not just wrap the call. Also folded here from TASK-4's review lows: wrap-path tests for rise_trans (monkeypatch engine.swe.rise_trans to raise swe.Error) and the fixstar2_ut/azalt wraps in sky_data - the exact site where the tuple regression slipped past unit tests. Ordering (Deck, 12-17, supersedes the earlier line): crash/correctness fixes first - TASK-16 (done, PR #13), then this, then TASK-9, then TASK-10 - then the reports TASK-6/TASK-7, then the MCP server TASK-5 (medium; hosted variant is TASK-17, Deferred). TASK-8's PR also carries PR #13's three review lows: (1) make the polar seam limit follow the birth date's obliquity instead of the fixed 66.55 (swe.calc_ut(jd, swe.ECL_NUT) gives xx[0] = true obliquity with no ephemeris files; reject abs(lat) > 90 - eps - 0.01; pin the date-dependence: lat 66.5 at year 1000 rejected, at 2000 accepted) and fix the README wording; (2) an OSError pin for _checked_zone (monkeypatch engine.ZoneInfo to raise). The rise_trans/fixstar2_ut/azalt monkeypatch wrap tests already landed in PR #13 - do not duplicate them here.
<!-- SECTION:NOTES:END -->
