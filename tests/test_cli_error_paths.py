"""The ChartError wrap paths of the four CLIs, driven in-process: the ephemeris
gate passes by monkeypatch and the engine call each wrap protects is made to
raise, so no ephemeris files are needed and nothing real is computed. All data
made up (the repo's hard rule)."""
import json
import sys

import pytest

import eclipses
import engine as E
import natal
import transits
import year

FAIL_TEXT = "made-up failure text"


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


def open_gate(monkeypatch):
    """Pass the printers' ephe gate without files (the tests never compute)."""
    monkeypatch.setattr(E, "ephe_ready", lambda: True)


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


def test_transits_positions_failure_wrapped(tmp_path, monkeypatch):
    """transits.main exits with the ChartError text through the Positions-loop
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
