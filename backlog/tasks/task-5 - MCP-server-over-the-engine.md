---
id: TASK-5
title: MCP server over the engine
status: To Do
assignee: []
created_date: '2026-12-17T17:03:00Z'
updated_date: '2026-12-17T17:13:00Z'
labels:
  - mcp
dependencies:
  - TASK-3
  - TASK-4
priority: medium
ordinal: 5000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Expose natal and transits to agent clients over stdio. Local only: the hosted variant (HTTP + container, Railway) is TASK-17, deferred until Tzurot's tool loop exists. Ordering (Deck 12-17, after Lila asked whether the MCP should go last): after the crash/correctness fixes (TASK-16, 8, 9, 10) and the reports (TASK-6, 7) — built then, it can offer the reports as tools from the start. Constraints: birth data arrives as tool arguments and is never stored or logged; error messages must not echo birth data; pyswisseph thread safety is unverified, so use a single worker or a lock; return structured facts, not interpretation.

Note (PR #20 round 2, engine._matched_local): each eclipse not observable from the place
costs one *_when_loc search that runs forward to the next observable one — possibly years —
and near the end of the se1 range it raises instead of returning None. Fine for the CLI;
bound it here (stop at jd_max plus a tolerance, or a cheap altitude pre-check) and keep the
loud raise honest.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
<!-- AC:END -->
