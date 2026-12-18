"""One shared ephemeris gate for the suite: HAS_EPHE, the skip reason text, the
requires_ephe marker and the strict-mode guards. Test modules import these by
name (no __init__.py in tests/, and pytest imports this file before them)."""
import os

import pytest

import engine as E

HAS_EPHE = E.ephe_ready()

EPHE_REASON = ("ephemeris files missing from ~/.local/share/swisseph (seas_18.se1): "
               "run ./transits once, its first step fetches them")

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
