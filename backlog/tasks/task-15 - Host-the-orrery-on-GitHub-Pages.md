---
id: TASK-15
title: Host the orrery on GitHub Pages
status: In Progress
assignee: []
created_date: '2026-12-17T17:13:00Z'
updated_date: '2026-12-18T05:43:24Z'
labels:
  - reports
  - ci
dependencies:
  - TASK-1
priority: medium
ordinal: 15000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Publishing decided 2026-12-18; hosting unblocks when the repo flip lands. orrery/orrery.html is already one self-contained static page, so no framework (no Astro) and no server: a small SHA-pinned Pages workflow publishes just that file as index.html. BLOCKED until the repo is public (flip decided 2026-12-18). The pre-public items — keyboard-reachable list rows, no third-party fetch, a visible AGPL source link — shipped 2026-12-17 (738c4d5). Remaining before it goes live: check on the live URL the birth form, saving and reloading a chart, Export/Import, and phone width.
<!-- SECTION:DESCRIPTION:END -->
