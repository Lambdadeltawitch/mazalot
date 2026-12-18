"""The MAZALOT_EPHE_PATH override and the loud Moshier fallback: engine reads the
override once at import, so every test here runs the venv Python in a SUBPROCESS
with the variable in its environment — setting it in the pytest process does
nothing (engine is already imported there). The fallback and natal-guard tests
are red-first: written against the pre-fix tree they fail (silent fallback, bare
traceback), and pass only once position() raises and natal.py guards. All data
made up (the repo's hard rule)."""
import json
import os
import subprocess
import sys

import pytest
import swisseph as swe

import engine as E
from conftest import made_up_chart

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VENV_PY = sys.executable  # the suite runs under the shared .venv


def _env(eph_path):
    """The subprocess env: the chart variable popped, MAZALOT_EPHE_PATH set (an
    import-time read) and the repo importable."""
    env = dict(os.environ)
    env.pop("MAZALOT_CHART", None)
    env["MAZALOT_EPHE_PATH"] = str(eph_path)
    env["PYTHONPATH"] = REPO
    return env


def run_py(code, eph_path):
    """A venv subprocess with MAZALOT_EPHE_PATH set (an import-time read)."""
    return subprocess.run([VENV_PY, "-c", code], capture_output=True, text=True,
                          env=_env(eph_path), cwd=REPO, timeout=120)


def empty_ephe(tmp_path):
    d = tmp_path / "empty-ephe"
    d.mkdir()
    return d


def test_ephe_path_env_override(tmp_path):
    moved = tmp_path / "moved-ephe"
    moved.mkdir()
    r = run_py("import engine; print(engine.EPHE_PATH)", moved)
    assert r.returncode == 0, r.stderr
    assert r.stdout.strip() == str(moved)


def test_ephe_ready_follows_override(tmp_path):
    empty = empty_ephe(tmp_path)
    probe = "import engine as e; print(e.ephe_ready())"
    r = run_py(probe, empty)
    assert r.returncode == 0, r.stderr
    assert r.stdout.strip() == "False"
    if not E.ephe_ready():
        pytest.skip("ephemeris files missing from the default directory; only the empty branch runs")
    r = run_py(probe, E.EPHE_PATH)
    assert r.returncode == 0, r.stderr
    assert r.stdout.strip() == "True"


def test_ephe_ready_needs_sefstars(tmp_path):
    """sky_data always reads the fixstars file (Algol), so sefstars.txt is part
    of the gate: seas/sepl/semo without it must not count as ready."""
    partial = tmp_path / "no-sefstars"
    partial.mkdir()
    for name in ("seas_18.se1", "sepl_18.se1", "semo_18.se1"):
        (partial / name).write_bytes(b"made-up bytes; existence is all the gate reads")
    r = run_py("import engine as e; print(e.ephe_ready())", partial)
    assert r.returncode == 0, r.stderr
    # Red-first: the three-file gate answers True here.
    assert r.stdout.strip() == "False"


def test_position_raises_on_moshier_fallback(tmp_path):
    empty = empty_ephe(tmp_path)
    probe = (
        "import swisseph as swe\n"
        "import engine as e\n"
        "try:\n"
        "    e.position(e.julday((2000, 1, 1, 12.0)), swe.SUN)\n"
        "except e.ChartError as err:\n"
        "    print('CHARTERROR:', err)\n"
        "else:\n"
        "    print('NO-RAISE')\n"
    )
    r = run_py(probe, empty)
    assert r.returncode == 0, r.stderr
    out = r.stdout.strip()
    # Red-first: the unfixed engine prints NO-RAISE (silent Moshier fallback).
    assert out.startswith("CHARTERROR:"), out
    msg = out[len("CHARTERROR:"):]
    assert "Sun" in msg                       # the body's display name
    assert "Moshier" in msg                   # what the positions fell back to
    assert str(empty) in msg                  # the fix: the data files directory
    assert "MAZALOT_EPHE_PATH" in msg         # ...and how to point at a complete set


def test_natal_exits_cleanly_without_ephe(tmp_path):
    empty = empty_ephe(tmp_path)
    chart = tmp_path / "made-up.json"
    chart.write_text(json.dumps({
        "name": "Made-up chart (made-up data)",
        "datetime_utc": "2000-01-01T12:00",
        "lat": 51.4779,
        "lon": 0.0,
        "house_system": "P",
        "tz": "UTC",
    }))
    env = _env(empty)
    r = subprocess.run([VENV_PY, "natal.py", "--chart", str(chart)],
                       capture_output=True, text=True, env=env, cwd=REPO, timeout=180)
    # Red-first: the unguarded natal.py crashes with a bare traceback instead.
    assert "Traceback" not in r.stderr, r.stderr
    assert r.returncode == 1
    assert "Ephemeris files missing in" in r.stderr
    assert str(empty) in r.stderr
    assert "./natal" in r.stderr


def test_natal_exits_cleanly_on_partial_ephe_set(tmp_path):
    """A partial set (seas present, sepl/semo missing) must fail the printers'
    gate with the missing-files message, not pass it and die mid-report."""
    partial = tmp_path / "partial-ephe"
    partial.mkdir()
    (partial / "seas_18.se1").write_bytes(b"made-up bytes; existence is all the gate reads")
    chart = made_up_chart(tmp_path)
    r = subprocess.run([VENV_PY, "natal.py", "--chart", str(chart)],
                       capture_output=True, text=True, env=_env(partial),
                       cwd=REPO, timeout=180)
    # Red-first: base passes the seas-only gate and dies in a bare traceback.
    assert "Traceback" not in r.stderr, r.stderr
    assert r.returncode == 1
    assert "Ephemeris files missing in" in r.stderr
    assert str(partial) in r.stderr


def test_ephe_path_env_tilde_expanded(tmp_path):
    """A ~ in MAZALOT_EPHE_PATH expands against the subprocess's HOME."""
    home = tmp_path / "home"
    eph = home / "mazalot-test-eph"
    eph.mkdir(parents=True)
    env = _env("~/mazalot-test-eph")
    env["HOME"] = str(home)
    r = subprocess.run([VENV_PY, "-c", "import engine; print(engine.EPHE_PATH)"],
                       capture_output=True, text=True, env=env, cwd=REPO, timeout=120)
    assert r.returncode == 0, r.stderr
    # Red-first: base prints the literal ~/ value.
    assert r.stdout.strip() == str(eph)
