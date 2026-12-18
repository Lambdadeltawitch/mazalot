---
id: TASK-15
title: Host the orrery on GitHub Pages
status: Done
assignee: []
created_date: '2026-12-17T17:13:00Z'
updated_date: '2026-12-18T14:35:40Z'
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
DONE 2026-12-18. Repo public (scrub PR #30 merged; main protected — test (3.10/3.11) required, linear history, force-push/deletions blocked, no review gate); PR #32 added CONTRIBUTING.md and the `contrib` branch for fork PRs; PR #33 shipped the SHA-pinned Pages workflow (build_type workflow; deploys on pushes to main); PR #35 folded PR #34's four review lows. Live-URL checks on https://lbds137.github.io/mazalot/ (agent Chrome, made-up chart data only): the birth form fills and auto-fills the time zone from the place (UTC+1 on a June 1990 date, correct), a saved chart reloads from browser storage, Export→Import round-trips the chart file, and at phone width the layout stays overflow-free with the wheel scaling and the chart controls collapsed into a named menu button that opens keyboard-focused. PR #33's five review lows (deploy-freshness check, push-path scoping, job-level permissions, persist-credentials, exact pin comments) ride docs/local/next-pr-lows.md. Ops note: a push made with the automerge GITHUB_TOKEN does not dispatch workflows — after a future `orrery/orrery.html` update on main, run `gh workflow run pages.yml --ref main`.
<!-- SECTION:DESCRIPTION:END -->
