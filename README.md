# ast1 ephemeris file for mazalot

`se01181s.se1` is the Swiss Ephemeris file for asteroid 1181 (Lilith), which
`engine.py`'s POINTS list reads. Astrodienst distributes it at
ephe.scryr.io/ephe/ast1/, but that host serves 403 to datacenter IPs (cloud VMs),
so this branch carries a copy for `.claude/cloud/setup.sh` and CI to fetch from
their authenticated clones of this repo. The interactive wrappers keep fetching
from scryr.

- Downloaded: 2026-12-17, from https://ephe.scryr.io/ephe/ast1/se01181s.se1
- sha256: cbc77938627e92358320f4fb3cd260f9d08585e41a559ce490a6f9d10f034dd6
- Regenerate: re-download from scryr and compare the hash; if it differs, stop and
  re-verify before replacing.

`LICENSE` in this branch is Swiss Ephemeris's copyright and licence notice,
verbatim. The repo chose the AGPL option (see SWISS_EPHEMERIS_NOTICE in the main
repo and TASK-1 in backlog/ for the terms research); preserving this notice on
copies is the licence's condition for redistribution.
