---
id: TASK-20
title: 'Orrery: DST fall-back resolves to the second occurrence east of UTC'
status: To Do
assignee: []
created_date: '2026-12-20T20:24:00Z'
labels:
  - orrery
  - natal-orrery
dependencies: []
priority: medium
ordinal: 20000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
zonedToUtc (orrery/build/src/ui.js:154; natal-orrery src/app/01-state-and-chart.js:298) picks the SECOND occurrence of a repeated clock time east of UTC (Berlin 2024-10-27 02:30, Sydney 2024-04-07 02:30) and the FIRST west of it (New York 2024-11-03 01:30), measured by running our ui.js copy in node. The form text says the first is always used (ui.js:1199, natal 05-chrome-form-boot.js:182). Found in PR #48 review.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A repeated clock time resolves to the first occurrence in both pages, east and west of UTC
- [ ] #2 A test pins Berlin, New York and Sydney fall-back cases
<!-- AC:END -->
