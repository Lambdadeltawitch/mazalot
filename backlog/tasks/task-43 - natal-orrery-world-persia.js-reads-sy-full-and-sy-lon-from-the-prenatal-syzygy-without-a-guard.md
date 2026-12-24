---
id: TASK-43
title: >-
  natal-orrery: world/persia.js reads sy.full and sy.lon from the prenatal
  syzygy without a guard
status: Done
assignee: []
created_date: '2026-12-24T21:04:17Z'
updated_date: '2026-12-24T21:38:17Z'
labels: []
dependencies: []
priority: medium
ordinal: 43000
---

Found by the PR #149 review (round 1, low): `E.prenatalSyzygy` can come back
empty (`return null` when the quarter walk finds nothing), and hyleg now
guards every use of it — but `natal-orrery/src/world/persia.js:20` still reads
`sy.full` and `sy.lon` unguarded, so a birth whose syzygy search comes up
empty would throw in the Persia panel. The line is older than PR #149; the
review flagged it there because that PR made the empty result a first-class
case instead of an assumption.

Fix shape: guard like hyleg.js does (`sy ? … : …`, with the panel saying what
is missing the way its midnight-sun rows already do), and pin it with a
browser test that stubs `E.prenatalSyzygy` to null and expects the panel's
missing-syzygy wording instead of a pageerror.
