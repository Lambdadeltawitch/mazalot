"""natal.py's hora-note plumbing, driven in-process over the real sky: E.hora is
made to raise a plain ChartError that ends without a period, so the note flows
through the engine's real _rulers -> sky_data/birth_sensitivity path (no fakes on
the engine calls). The reason belongs in the day/hour line only — a raw message
with a '|' or a newline would break the table's Markdown, and it repeats in every
shifted row. Chart data is conftest's made_up_chart and the failure text is
synthetic; all data made up (the repo's hard rule)."""
import sys

import natal
import engine as E
from conftest import gate_module, made_up_chart

gate_module(globals())

NOTE = "made-up planetary-hour failure, no dot"


def run_natal_with_hora_failure(tmp_path, monkeypatch, capsys):
    """natal.main()'s stdout when E.hora raises a dot-less ChartError; everything
    else (sky_data, birth_sensitivity, the whole report) is the real machinery."""
    monkeypatch.setattr(sys, "argv", ["natal", "--chart", made_up_chart(tmp_path)])

    def boom(chart, ut):
        raise E.ChartError(NOTE)

    monkeypatch.setattr(E, "hora", boom)
    natal.main()
    return capsys.readouterr().out


def test_hour_cells_show_the_short_note(tmp_path, monkeypatch, capsys):
    out = run_natal_with_hora_failure(tmp_path, monkeypatch, capsys)
    assert "Planetary hour" in out                      # the table is reached
    assert out.count("| no hour (see note) |") == 2     # chart row + the shifted row
    assert f"| {NOTE} |" not in out                     # never the raw message


def test_note_appears_once(tmp_path, monkeypatch, capsys):
    out = run_natal_with_hora_failure(tmp_path, monkeypatch, capsys)
    assert out.count(NOTE) == 1                         # the day/hour line only


def test_day_hour_line_supplies_the_period(tmp_path, monkeypatch, capsys):
    out = run_natal_with_hora_failure(tmp_path, monkeypatch, capsys)
    assert f"{NOTE}. The calendar says" in out          # the printer adds the boundary
    assert f"{NOTE} The calendar says" not in out       # it never relies on the engine's
