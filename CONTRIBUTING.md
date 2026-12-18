
# Contributing to Mazalot

Thanks for wanting to help. Mazalot is Vedic astrology tooling over Swiss
Ephemeris: a natal table, a transit scanner, an eclipses report and a year
events report, plus a browser-based orrery UI.

## The one hard rule

**No real person's birth data ever enters this repository** — not in fixtures,
tests, history, commits or prompts. That includes your own chart. Birth data in
examples and tests is invented, and the example chart is labelled as such.
Loading an existing chart file into your local copy is fine; committing one is
not. A pull request carrying real birth data will be declined and the data
removed.

## Licence

Mazalot is free software under [AGPL-3.0-only](LICENSE). By opening a pull
request you license your contribution under the same licence. If you run a
modified version as a network service, the AGPL's section 13 requires you to
offer that version's source to the people using it.

Swiss Ephemeris, which the calculations depend on, is dual-licensed; this
project uses it under its AGPL option. Its terms are in
[SWISS_EPHEMERIS_NOTICE](SWISS_EPHEMERIS_NOTICE).

## Ground rules

- **Pull requests only.** Nothing lands on `main` directly.
- **Rebase-only.** Keep pull-request branches free of merge commits — rebase
  onto the target branch instead.
- **Green CI.** Every pull request runs the test suite (Python 3.10 and 3.11);
  both must pass before merge.
- **Discuss big changes first.** Open an issue before building a new feature or
  changing existing behavior, so the work lands in a direction the maintainer
  can merge.

## Submitting a change

1. Fork the repository and branch off `contrib`.
2. Open your pull request **against the `contrib` branch** — the staging branch
   for external contributions — not against `main`. The maintainer reviews
   pull requests there and lands `contrib` onto `main` (rebase merge, like
   every branch) once it is ready.
3. Leave your branch open to maintainer edits (on forks this is the default
   "allow edits by maintainers" setting), so small fixes can land without
   another round trip.
4. Keep pull requests focused: one change per pull request, with tests for new
   behavior.

## Development setup

Requires Python 3.10 or 3.11 (3.12+ needs a C compiler to build pyswisseph
from source).

```
python -m venv .venv
.venv/bin/pip install -r requirements-dev.txt
.venv/bin/python -m pytest tests/ -q
```

The smoke-test tier needs Swiss Ephemeris data files. `bash
.claude/cloud/setup.sh` fetches them into `~/.local/share/swisseph`. (The
`./transits`-style wrappers assume a `tools` distrobox — see README if your
setup differs.) Setting `MAZALOT_EPHE_REQUIRED=1` makes a missing-ephemeris
skip fail instead of pass — this is how CI runs the suite.

## Reporting bugs

Include the command you ran, what you expected, and what happened. Do not
attach real chart data — use the labelled example chart or invented data.
