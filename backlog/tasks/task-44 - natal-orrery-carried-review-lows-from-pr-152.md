---
id: TASK-44
title: >-
  natal-orrery: carried review lows from PR #152 (noLagnaText one-line
  fragility, diamond-test restore)
status: Done
assignee: []
created_date: '2026-12-24T22:11:33Z'
updated_date: '2026-12-24T22:11:33Z'
labels: []
dependencies: []
priority: low
ordinal: 44000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Two low findings rode PR #152's PASS verdict (round 2, head `bc01576`); they ride the next PR that touches the same files. (1) `noLagnaText` (src/app/02-layers.js:122) must stay a one-liner because natal-orrery/check/cells.js slices it out with indexOf('\n', nfrom) the same way as lagnaSign; if someone wraps the function across lines, the cells check breaks with a confusing syntax error, not its "not found" message. Fix: a comment on the function saying it must stay on one line, or have cells.js cut at the next closing brace as it does for diamondSVG. (2) The diamond test's T.CUR.time swap (natal-orrery/browser/inside.spec.mjs, the "no lagna" test) is not in a try/finally, so the restore only runs if the diamondSVG call above it does not throw; the page is thrown away after the test, so this has no real effect — it is about the comment matching the code.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Both lows are folded into the next natal-orrery PR touching 02-layers.js or the diamond test (with the card cited in that PR's body), or dispositioned here
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Source: review of PR #152 round 2 (2026-12-24). Verdict PASS, PR merged as d6b948d; lows carried per the fold practice.
2026-12-24 (landing of #153, the composite Inspector): checked — that PR touches neither 02-layers.js nor the diamond test (it lives in browser/inside.spec.mjs; #153 touches behaviour.spec.mjs only), so no fold. Still open for the next qualifying PR.
2026-12-24 22:54 EST: both lows folded in PR #154 (merged as 351a6dd by automerge, suite green on the exact tree via cloud run tests-1ce958cd91): cells.js validates the first-line cut ends in `}` and says plainly that lagnaSign/noLagnaText must stay one-liners; the diamond test restores T.CUR.time in a finally. Fix shapes chosen to leave the built page untouched (no version bump). The #154 review's three own lows carry on TASK-47.
<!-- SECTION:NOTES:END -->
