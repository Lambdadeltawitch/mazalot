---
id: TASK-8
title: hora() circumpolar crash and 60-66 degree ruler edge
status: To Do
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
CI review of PR #12 (2026-12-17) independently confirmed the circumpolar mechanism: swe.rise_trans does NOT raise when the Sun is circumpolar - it returns res == -2 and tret[0] == 0.0, so after TASK-4's wrap hora() still produces nonsense quietly (rise/sset/nxt all 0.0-driven). The fix must CHECK that return flag, not just wrap the call. Also folded here from TASK-4's review lows: wrap-path tests for rise_trans (monkeypatch engine.swe.rise_trans to raise swe.Error) and the fixstar2_ut/azalt wraps in sky_data - the exact site where the tuple regression slipped past unit tests. Ordering (agreed with Deck 12-17): TASK-16 first (small seam change), then TASK-5 (MCP server, high), then this; both 16 and 8 land before the reports TASK-6/TASK-7.
<!-- SECTION:NOTES:END -->
