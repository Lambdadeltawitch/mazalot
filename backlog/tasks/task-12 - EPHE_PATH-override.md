---
id: TASK-12
title: EPHE_PATH override
status: Done
assignee: []
created_date: '2026-12-17T17:03:00Z'
updated_date: '2026-12-17T23:40:00Z'
labels:
  - engine
dependencies: []
priority: low
ordinal: 12000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Let the ephemeris directory be overridden via an environment variable or Chart field instead of the fixed path, so tests and alternate installs can point elsewhere.
<!-- SECTION:DESCRIPTION:END -->

## Implementation notes
<!-- SECTION:NOTES:BEGIN -->
Shipped in PR #22 (rebase merge ded5c9e, 2026-12-17): MAZALOT_EPHE_PATH, read once at import (documented in the code comment + README), feeding swe.set_ephe_path and ephe_ready(). The `transits` wrapper still fetches to the default dir regardless (README says so); `~` in the value is expanded (PR #40; closes PR #22 round 1's carried note). tests/test_ephe_path.py pins the override in subprocesses (an import-time read; setting it in the pytest process does nothing).
<!-- SECTION:NOTES:END -->
