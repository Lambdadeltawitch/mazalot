"""One shared ephemeris gate for the suite: HAS_EPHE, the skip reason text, the
requires_ephe marker, the strict-mode guards and the shared made-up chart. Test
modules import these by name (no __init__.py in tests/, and pytest imports this
file before them).

Those by-name imports rely on pytest's default `prepend` import mode — there is
no pytest config in the rootdir and no tests/__init__.py; switching to
--import-mode=importlib or adding tests/__init__.py breaks the importers."""
import json
import os

import pytest

import engine as E

HAS_EPHE = E.ephe_ready()

EPHE_REASON = (f"ephemeris files missing from {E.EPHE_PATH} (seas_18.se1, sepl_18.se1, "
               "semo_18.se1): run ./transits once, its first step fetches them")

requires_ephe = pytest.mark.skipif(not HAS_EPHE and os.environ.get("MAZALOT_EPHE_REQUIRED") != "1",
                                   reason=EPHE_REASON)


def require_ephe():
    """In-body guard: under MAZALOT_EPHE_REQUIRED=1 a skip would hide a broken
    setup, so fail; otherwise plain-skip with the shared reason."""
    if os.environ.get("MAZALOT_EPHE_REQUIRED") == "1":
        pytest.fail(EPHE_REASON + " MAZALOT_EPHE_REQUIRED=1 forbids skipping.")
    pytest.skip(EPHE_REASON)


def fail_strict_missing():
    """Collection-time guard: under MAZALOT_EPHE_REQUIRED=1 a missing set fails
    collection (a skipped tier would hide a broken setup behind a green rc)."""
    if os.environ.get("MAZALOT_EPHE_REQUIRED") == "1" and not HAS_EPHE:
        pytest.fail(EPHE_REASON + " MAZALOT_EPHE_REQUIRED=1 forbids skipping.")


def gate_module(ns):
    """The module-level gate: strict-missing fails collection; otherwise the
    module's tests skip with the shared reason."""
    fail_strict_missing()
    ns["pytestmark"] = pytest.mark.skipif(not HAS_EPHE, reason=EPHE_REASON)


def made_up_chart(tmp_path):
    """A made-up chart file: the example chart's field shape, synthetic values."""
    p = tmp_path / "made-up.json"
    p.write_text(json.dumps({
        "name": "Made-up chart (made-up data)",
        "datetime_utc": "2000-01-01T12:00",
        "lat": 51.4779,
        "lon": 0.0,
        "house_system": "P",
        "tz": "UTC",
    }))
    return str(p)
