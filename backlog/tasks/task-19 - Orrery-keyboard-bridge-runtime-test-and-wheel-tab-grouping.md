---
id: TASK-19
title: 'Orrery: keyboard-bridge runtime test and wheel tab-stop grouping'
status: To Do
assignee: []
created_date: '2026-12-18T21:58:00Z'
updated_date: '2026-12-18T21:58:00Z'
labels:
  - review-lows
dependencies: []
priority: medium
ordinal: 19000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Two items filed from PR #45's round-1 review (both checked against the PR head tree):

- [ ] Runtime coverage of the keyboard bridge: nothing tests Enter/Space, the arrow walk, the repeat guard or the SVG dispatch at runtime — the static checks cannot catch a `t.click()` TypeError on SVGElement, which is exactly the class of bug the round-1 review caught (finding 1: the bridge's `t.click()` at orrery/build/src/ui.js:999 throws on the new SVG `g.pt`/`g.hn`/`polygon.hn` targets). A small DOM-level test (happy-dom or jsdom) over the built page would pin: Enter on a focused `g.pt` dispatches the click without throwing, the arrow walk moves focus and flips tabindex, a single-row table no-ops, a held Enter does not re-fire. Filed rather than ridden along because it needs a devDependency decision (happy-dom vs jsdom) and a CI wiring choice (orrery-fresh or a node test step) — a spend/manifest call, not an engineering-only one.
- [ ] The wheel's tab stops: every planet and house on the SVG wheel is its own Tab stop (roughly 20-35) in SVG source order, not zodiac order; consider one roving group for the wheel like the row tables have (PR #45 round 1 review, finding 5's third bullet — a "consider" design item, not a defect).
<!-- SECTION:DESCRIPTION:END -->
