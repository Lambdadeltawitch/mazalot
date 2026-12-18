"""The ChartError wrap paths of the four CLIs, driven in-process: the ephemeris
gate passes by monkeypatch and the engine call each wrap protects is made to
raise, so no ephemeris files are needed and nothing real is computed. The chart
file comes from conftest's made_up_chart; all data made up (the repo's hard rule)."""
import sys

import pytest

import eclipses
import engine as E
import natal
import transits
import year
from conftest import made_up_chart

FAIL_TEXT = "made-up failure text"


def open_gate(monkeypatch):
    """Pass the printers' ephe gate without files (the tests never compute)."""
    monkeypatch.setattr(E, "ephe_ready", lambda: True)


def fake_natal_chart():
    """A synthetic NatalChart: the engine's point list with S.Node after N.Node,
    every longitude made up — enough for natal's pure printer helpers, so the
    tests below reach the mid-report wraps without ephemeris files."""
    body_pts = [(n, 7.0 * (i + 1)) for i, (n, _) in enumerate(E.POINTS)]
    node_idx = next(i for i, (n, _) in enumerate(body_pts) if n == "N.Node (mean)")
    node = body_pts[node_idx][1]
    body_pts.insert(node_idx + 1, ("S.Node (mean)", (node + 180.0) % 360.0))
    return E.NatalChart(ayan=0.0,
                        cusps=tuple(30.0 * i for i in range(12)),
                        points=[("Ascendant", 120.0), ("Midheaven", 30.0)] + body_pts,
                        mean_node=node)


def fake_sky_data():
    """A synthetic SkyData: every field made up, shapes only."""
    return E.SkyData(algol_lon=0.0, algol_alt=30.0, algol_peak_h=1.0,
                     algol_nearest="Sun", algol_nearest_sep=5.0,
                     algol_phase_days=2.0, algol_period_days=2.96,
                     algol_bright=True, day_ruler="Moon", hour_ruler="Mars",
                     civil_weekday=0, venus_elong=10.0, venus_superior=True,
                     venus_conj_jd=2451545.0, venus_days_since_conj=30.0,
                     above_horizon=[("Sun", 30.0)], hora_note=None)


def test_natal_chart_failure_wrapped(tmp_path, monkeypatch):
    """natal.main exits with the ChartError text through the natal_chart wrap."""
    open_gate(monkeypatch)
    monkeypatch.setattr(sys, "argv", ["natal", "--chart", made_up_chart(tmp_path)])

    def boom(chart):
        raise E.ChartError(FAIL_TEXT)

    monkeypatch.setattr(E, "natal_chart", boom)
    with pytest.raises(SystemExit) as e:
        natal.main()
    assert str(e.value.code) == FAIL_TEXT


def test_transits_natal_points_failure_wrapped(tmp_path, monkeypatch, capsys):
    """transits.main exits with the ChartError text through the report-wide wrap
    when the natal points raise, printing nothing first (the whole report computes
    before anything prints)."""
    open_gate(monkeypatch)
    monkeypatch.setattr(sys, "argv", ["transits", "--chart", made_up_chart(tmp_path)])

    def boom(chart):
        raise E.ChartError(FAIL_TEXT)

    monkeypatch.setattr(E, "natal_points", boom)
    with pytest.raises(SystemExit) as e:
        transits.main()
    assert str(e.value.code) == FAIL_TEXT
    assert capsys.readouterr().out == ""


def test_transits_scan_events_failure_wrapped(tmp_path, monkeypatch, capsys):
    """transits.main exits with the ChartError text through the report-wide wrap
    when the event scan raises, printing nothing first (the whole report computes
    before anything prints)."""
    open_gate(monkeypatch)
    monkeypatch.setattr(sys, "argv", ["transits", "--chart", made_up_chart(tmp_path)])
    fake_natal = {"Asc": 100.0, "MC": 10.0, **{name: 0.0 for name, _ in E.BODIES}}
    monkeypatch.setattr(E, "natal_points", lambda chart: fake_natal)
    monkeypatch.setattr(E, "position", lambda jd, body: (0.0, 0.0))
    monkeypatch.setattr(E, "aspects_now", lambda *args: [])

    def boom(*args, **kwargs):
        raise E.ChartError(FAIL_TEXT)

    monkeypatch.setattr(E, "scan_events", boom)
    with pytest.raises(SystemExit) as e:
        transits.main()
    assert str(e.value.code) == FAIL_TEXT
    assert capsys.readouterr().out == ""


def test_transits_positions_failure_wrapped(tmp_path, monkeypatch):
    """transits.main exits with the ChartError text through the report-wide
    wrap (the natal points are faked so no ephemeris is touched)."""
    open_gate(monkeypatch)
    monkeypatch.setattr(sys, "argv", ["transits", "--chart", made_up_chart(tmp_path)])
    fake_natal = {"Asc": 100.0, "MC": 10.0, **{name: 0.0 for name, _ in E.BODIES}}
    monkeypatch.setattr(E, "natal_points", lambda chart: fake_natal)

    def boom(jd, body):
        raise E.ChartError(FAIL_TEXT)

    monkeypatch.setattr(E, "position", boom)
    with pytest.raises(SystemExit) as e:
        transits.main()
    assert str(e.value.code) == FAIL_TEXT


def test_year_report_body_failure_wrapped(tmp_path, monkeypatch):
    """year.main already wraps its report body; this drives it for coverage."""
    open_gate(monkeypatch)
    monkeypatch.setattr(sys, "argv", ["year", "--chart", made_up_chart(tmp_path)])

    def boom(*args, **kwargs):
        raise E.ChartError(FAIL_TEXT)

    monkeypatch.setattr(E, "natal_points", boom)
    with pytest.raises(SystemExit) as e:
        year.main()
    assert str(e.value.code) == FAIL_TEXT


def test_eclipses_failure_wrapped(tmp_path, monkeypatch):
    """eclipses main already wraps its E.eclipses call; coverage."""
    open_gate(monkeypatch)
    monkeypatch.setattr(sys, "argv", ["eclipses", "--chart", made_up_chart(tmp_path)])

    def boom(jd, days, geo=None):
        raise E.ChartError(FAIL_TEXT)

    monkeypatch.setattr(E, "eclipses", boom)
    with pytest.raises(SystemExit) as e:
        eclipses.main()
    assert str(e.value.code) == FAIL_TEXT


def test_natal_sky_data_failure_wrapped(tmp_path, monkeypatch):
    """natal.main exits with the ChartError text through the sky_data wrap
    (natal's data is faked so no ephemeris is touched; natal prints earlier
    sections first, so this is a mid-flow wrap)."""
    open_gate(monkeypatch)
    monkeypatch.setattr(sys, "argv", ["natal", "--chart", made_up_chart(tmp_path)])
    monkeypatch.setattr(E, "natal_chart", lambda chart: fake_natal_chart())

    def boom(chart):
        raise E.ChartError(FAIL_TEXT)

    monkeypatch.setattr(E, "sky_data", boom)
    with pytest.raises(SystemExit) as e:
        natal.main()
    assert str(e.value.code) == FAIL_TEXT


def test_natal_birth_sensitivity_failure_wrapped(tmp_path, monkeypatch):
    """natal.main exits with the ChartError text through the birth_sensitivity
    wrap (natal's data is faked so no ephemeris is touched; natal prints earlier
    sections first, so this is a mid-flow wrap)."""
    open_gate(monkeypatch)
    monkeypatch.setattr(sys, "argv", ["natal", "--chart", made_up_chart(tmp_path)])
    monkeypatch.setattr(E, "natal_chart", lambda chart: fake_natal_chart())
    monkeypatch.setattr(E, "sky_data", lambda chart: fake_sky_data())

    def boom(chart, ut):
        raise E.ChartError(FAIL_TEXT)

    monkeypatch.setattr(E, "birth_sensitivity", boom)
    with pytest.raises(SystemExit) as e:
        natal.main()
    assert str(e.value.code) == FAIL_TEXT
