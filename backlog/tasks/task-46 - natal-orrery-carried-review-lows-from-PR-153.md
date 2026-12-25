---
id: TASK-46
title: 'natal-orrery: carried review lows from PR #153'
status: Done
assignee: []
created_date: '2026-12-25T02:37:38Z'
updated_date: '2026-12-25T15:02:02Z'
labels: []
dependencies: []
priority: low
ordinal: 46000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Three lows from the 2026-12-24 fresh-context review of PR #153 that do not block the PR (posted on the PR as carryable). (1) compositeOverview dereferences moon.sid unguarded (inspector-positions-threads-timing.js:113) while sg/asc/near are guarded - consistency only, moon is always present in practice. (2) compositeCard shows both people's rows as unlabelled tropical degrees (line 123), ~24 deg off the wheel when the composite layer is switched to sidereal (S.synSid) - follow synSid or label the zodiac. (3) Test coverage: untimed-partner point selection (would have caught the elementCard medium), the 'on the cusp' branch, the dropped 'natal ' in composite aspect titles, the >175 deg midpoint-flip warning, and the absent-id fallback. Ride the next PR touching the composite Inspector files.
<!-- SECTION:DESCRIPTION:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-25: all three lows shipped in the approved #153 head ee766aa1, merged to main as 37e49e0 (moon guard, synSid labelling, the coverage list).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Shipped inside PR #153 (37e49e0).
<!-- SECTION:FINAL_SUMMARY:END -->
