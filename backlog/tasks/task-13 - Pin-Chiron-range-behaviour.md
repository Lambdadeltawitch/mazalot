---
id: TASK-13
title: Pin Chiron range behaviour
status: Done
assignee: []
created_date: '2026-12-17T17:03:00Z'
labels:
  - tests
dependencies: []
priority: low
ordinal: 13000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Chiron positions only exist roughly 650-4650 CE in the seed data. Document the range and pin the out-of-range behaviour with a test.
<!-- SECTION:DESCRIPTION:END -->

## Implementation notes
<!-- SECTION:NOTES:BEGIN -->
Probed 12-17 (main venv, engine.position, years 500/1000/3000/5000): out-of-seed-range already raises ChartError with the exact seed bounds ("Chiron's ephemeris is restricted to JD 1967601.5 - JD 3419437.5" ≈ 675-4650 CE); in-range years OUTSIDE the fetched file raise naming the missing file ("seas_06.se1 not found" for 1000, "seas_30.se1 not found" for 3000) — seas_18.se1 covers roughly 1760-2400, so the practical range is file-bound. The unit is: pin both error shapes (seed-range raise + missing-seas_XX raise) and document the practical range beside the theoretical one. Note the position() Moshier check from PR #22 runs first on the venv that has files, so these raises come from swe through _swe, not the fallback path.

DONE (PR #23, merged 71f982d; round 2 PR #24, merged 875bf06): three tests in tests/test_chiron_range.py (seed-range raise years 500/5000 unskipped — swe checks the seed window in swecalc before any file access, reviewer-confirmed and gate-proven with MAZALOT_EPHE_PATH=/nonexistent; file-bound raise years 1000/3000 with the requires_ephe skip + in-body MAZALOT_EPHE_REQUIRED=1 fail-guard; year-2000 positive control with math.isfinite), one range comment beside the engine's BODIES entry, one README sentence (reviewer wording: file-bound raise names the missing seas_XX file; only the seed-range raise names the JD limit). PR #23's review PASS carried 4 lows — all applied in PR #24; PR #24's review PASS carried 2 lows: isfinite(lon) redundancy kept (reviewer-sanctioned keep-or-drop; `0.0 <= lon < 360.0` already rejects NaN/inf), the skipif+in-body-fail pair consolidation filed on TASK-18. Boundary years at either edge of seas_18's coverage remain unpinned (never probed; both doc claims hedge).
<!-- SECTION:NOTES:END -->
