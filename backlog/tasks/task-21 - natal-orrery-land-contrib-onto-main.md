---
id: TASK-21
title: 'natal-orrery: land contrib onto main'
status: To Do
assignee: []
created_date: '2026-12-20T20:24:01Z'
labels:
  - natal-orrery
dependencies: []
priority: high
ordinal: 21000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
PR #48 (Nevae, Natal Orrery v4.43) is merged into contrib. Before contrib goes to main (comment on PR #48 lists file:line):
Needed: storage prefix natal-orrery. (incl. theme bootstrap); AI scrub misses the solar return date (02-layers.js:146) and synastry partner name (reading.js:95), and the AI note must say positions are sent; keyboard reach for wheel targets (port PR #45 bridge); AGPL source link.
Smaller (ours): alfonsine.js:55 pr.st vs pr.star; plaintext remembered-key warning; CI freshness job for natal-orrery/dist; drop the "keeps its own licence" sentence in optional/README.md; seyag:accessibility pass (light-theme contrast in 3D and astrocartography, colour-only signals).
Possible, unverified: unknown-time D2-D9 lagna from noon chart (02-layers.js:123); linear fixed-star precession (01-state-and-chart.js:112).
Open question to Nevae: provenance of the new prose tables.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Storage prefix changed
- [ ] #2 AI scrub covers return date and partner name; note mentions positions
- [ ] #3 Wheel targets keyboard-reachable
- [ ] #4 AGPL source link present
- [ ] #5 CI checks natal-orrery dist freshness
- [ ] #6 alfonsine pr.st bug fixed
- [ ] #7 Accessibility pass done
<!-- AC:END -->
