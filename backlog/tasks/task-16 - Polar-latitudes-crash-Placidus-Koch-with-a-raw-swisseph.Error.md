---
id: TASK-16
title: Polar latitudes crash Placidus/Koch with a raw swisseph.Error
status: To Do
assignee: []
created_date: '2026-12-17T18:03:00Z'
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
