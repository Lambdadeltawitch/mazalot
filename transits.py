#!/usr/bin/env python3
"""
Transit check against a natal chart (Swiss Ephemeris).

Run it through the wrapper beside this file:
  ./transits --chart PATH [--date YYYY-MM-DD] [--days N] [--fast] [--tz ZONE]
The chart file is a small JSON (see examples/chart.example.json); instead of --chart you can set
the environment variable MAZALOT_CHART to its path.

Prints: where the planets are on the date, which of them are within orb of a natal
point, and every exact hit and station in the next N days (default 60).
Sun, Moon, Mercury and Venus are left out of the aspect lists unless --fast is given.
"""
import argparse
import json
import os
import sys
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

import swisseph as swe

EPHE_PATH = os.path.expanduser("~/.local/share/swisseph")

# Natal chart, filled in by set_chart() from the chart file. BIRTH_UT is (year, month, day, decimal hour) in UT.
BIRTH_UT = None
BIRTH_LAT = BIRTH_LON = None
HOUSE_SYSTEM = b"P"
LOCAL_TZ = ZoneInfo("UTC")  # display zone for dates; the chart's "tz" key or --tz overrides it
CHART_NAME = ""
HOUSE_NAMES = {"P": "Placidus", "K": "Koch", "O": "Porphyry", "R": "Regiomontanus", "C": "Campanus",
               "E": "equal", "W": "whole sign", "B": "Alcabitius", "T": "topocentric"}


def load_chart(path=None):
    """Read the chart file (path, else $MAZALOT_CHART) into a dict with keys name, birth_ut, lat, lon,
    house_system (one letter), tz (IANA name)."""
    path = path or os.environ.get("MAZALOT_CHART")
    if not path:
        sys.exit("No chart: pass --chart PATH or set MAZALOT_CHART (see examples/chart.example.json).")
    try:
        with open(path, encoding="utf-8") as f:
            raw = json.load(f)
        dt = datetime.fromisoformat(raw["datetime_utc"])
        lat, lon = float(raw["lat"]), float(raw["lon"])
    except (OSError, ValueError, KeyError) as e:
        sys.exit(f"Cannot read chart file {path}: {e!r}")
    hs = str(raw.get("house_system", "P"))[:1].upper() or "P"
    return {"name": raw.get("name", ""), "lat": lat, "lon": lon, "house_system": hs,
            "tz": raw.get("tz", "UTC"),
            "birth_ut": (dt.year, dt.month, dt.day, dt.hour + dt.minute / 60 + dt.second / 3600)}


def set_chart(chart, tz=None):
    global BIRTH_UT, BIRTH_LAT, BIRTH_LON, HOUSE_SYSTEM, LOCAL_TZ, CHART_NAME
    BIRTH_UT, BIRTH_LAT, BIRTH_LON = chart["birth_ut"], chart["lat"], chart["lon"]
    HOUSE_SYSTEM = chart["house_system"].encode()
    CHART_NAME = chart["name"]
    LOCAL_TZ = ZoneInfo(tz or chart["tz"])

SIGNS = ["Ari", "Tau", "Gem", "Can", "Leo", "Vir", "Lib", "Sco", "Sag", "Cap", "Aqu", "Pis"]
BODIES = [
    ("Sun", swe.SUN), ("Moon", swe.MOON), ("Mercury", swe.MERCURY), ("Venus", swe.VENUS),
    ("Mars", swe.MARS), ("Jupiter", swe.JUPITER), ("Saturn", swe.SATURN),
    ("Uranus", swe.URANUS), ("Neptune", swe.NEPTUNE), ("Pluto", swe.PLUTO),
    ("Chiron", swe.CHIRON), ("N.Node", swe.MEAN_NODE),
    ("Lilith(mean)", swe.MEAN_APOG), ("Lilith(true)", swe.OSCU_APOG),
    ("Ceres", swe.CERES), ("Pallas", swe.PALLAS), ("Juno", swe.JUNO), ("Vesta", swe.VESTA),
]
FAST = {"Sun", "Moon", "Mercury", "Venus"}
# The true (osculating) apogee swings by degrees within a month; it is listed, not tracked.
UNTRACKED = {"Lilith(true)"}
ASPECTS = [("conj", 0), ("sext", 60), ("sqr", 90), ("trine", 120), ("opp", 180)]
FLAGS = swe.FLG_SWIEPH | swe.FLG_SPEED


def fmt(lon):
    lon %= 360
    sign = int(lon // 30)
    deg = lon - 30 * sign
    return f"{int(deg):2d}°{int((deg - int(deg)) * 60):02d}' {SIGNS[sign]}"


def pos(jd, body):
    res, _ = swe.calc_ut(jd, body, FLAGS)
    return res[0], res[3]


def jd_of(dt):
    u = dt.astimezone(timezone.utc)
    return swe.julday(u.year, u.month, u.day, u.hour + u.minute / 60 + u.second / 3600)


def dt_of(jd):
    y, m, d, h = swe.revjul(jd)
    return (datetime(y, m, d, tzinfo=timezone.utc) + timedelta(hours=h)).astimezone(LOCAL_TZ)


def diff(a, b):
    """Signed angle a - b in (-180, 180]."""
    return (a - b + 180) % 360 - 180


def natal_points():
    jd = swe.julday(*BIRTH_UT)
    pts = [(name, pos(jd, body)[0]) for name, body in BODIES]
    _, ascmc = swe.houses(jd, BIRTH_LAT, BIRTH_LON, HOUSE_SYSTEM)
    pts += [("Asc", ascmc[0]), ("MC", ascmc[1])]
    return pts


def bisect(f, lo, hi):
    flo = f(lo)
    for _ in range(40):
        mid = (lo + hi) / 2
        fm = f(mid)
        if (fm > 0) == (flo > 0):
            lo, flo = mid, fm
        else:
            hi = mid
    return (lo + hi) / 2


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--chart", help="natal chart JSON file (default: $MAZALOT_CHART)")
    ap.add_argument("--tz", help="IANA zone for displayed dates (default: the chart's tz, else UTC)")
    ap.add_argument("--date", help="local date YYYY-MM-DD (default: now)")
    ap.add_argument("--days", type=int, default=60, help="how far ahead to list exact hits (default 60)")
    ap.add_argument("--orb", type=float, default=1.5, help="orb in degrees for 'in orb now' (default 1.5)")
    ap.add_argument("--fast", action="store_true", help="include Sun, Moon, Mercury, Venus transits")
    args = ap.parse_args()

    set_chart(load_chart(args.chart), args.tz)
    if not os.path.exists(os.path.join(EPHE_PATH, "seas_18.se1")):
        sys.exit(f"Ephemeris files missing in {EPHE_PATH}: run the wrapper (./transits), it fetches them.")
    swe.set_ephe_path(EPHE_PATH)

    when = (datetime.strptime(args.date, "%Y-%m-%d").replace(hour=12, tzinfo=LOCAL_TZ)
            if args.date else datetime.now(LOCAL_TZ))
    jd0 = jd_of(when)
    natal = natal_points()
    movers = [(n, b) for n, b in BODIES if n not in UNTRACKED and (args.fast or n not in FAST)]

    print(f"Transits for {when:%Y-%m-%d %H:%M %Z}   (natal: {CHART_NAME or 'chart'}, "
          f"{BIRTH_UT[0]:04d}-{BIRTH_UT[1]:02d}-{BIRTH_UT[2]:02d} UT {BIRTH_UT[3]:.2f}h, "
          f"{HOUSE_NAMES.get(HOUSE_SYSTEM.decode(), HOUSE_SYSTEM.decode())})")
    print("\nPositions")
    for name, body in BODIES:
        lon, speed = pos(jd0, body)
        nlon = dict(natal)[name]
        print(f"  {name:13s} {fmt(lon)} {'R' if speed < 0 else ' '}    natal {fmt(nlon)}")
    asc, mc = dict(natal)["Asc"], dict(natal)["MC"]
    print(f"  {'natal angles':13s} Asc {fmt(asc)}, MC {fmt(mc)}")

    print(f"\nIn orb now (within {args.orb}°)")
    rows = []
    for tname, body in movers:
        lon, speed = pos(jd0, body)
        for nname, nlon in natal:
            for aname, angle in ASPECTS:
                for sgn in ((1,) if angle in (0, 180) else (1, -1)):
                    d = diff(lon, nlon + sgn * angle)
                    if abs(d) <= args.orb:
                        # applying = the gap is closing
                        state = "applying" if (d < 0) == (speed > 0) else "separating"
                        rows.append((abs(d), f"  {tname:13s} {aname:5s} natal {nname:13s} orb {abs(d):4.2f}°  {state}"
                                             f"{'  (retrograde)' if speed < 0 else ''}"))
    for _, line in sorted(rows):
        print(line)
    if not rows:
        print("  nothing")

    print(f"\nExact hits and stations, next {args.days} days")
    events = []
    step = 0.25
    n = int(args.days / step)
    for tname, body in movers:
        prev_lon, prev_speed = pos(jd0, body)
        for i in range(1, n + 1):
            jd = jd0 + i * step
            lon, speed = pos(jd, body)
            if (speed > 0) != (prev_speed > 0) and tname not in ("N.Node", "Lilith(mean)"):
                t = bisect(lambda x: pos(x, body)[1], jd - step, jd)
                kind = "stations direct" if speed > 0 else "stations retrograde"
                events.append((t, f"{tname} {kind} at {fmt(pos(t, body)[0])}"))
            for nname, nlon in natal:
                for aname, angle in ASPECTS:
                    for sgn in ((1,) if angle in (0, 180) else (1, -1)):
                        target = nlon + sgn * angle
                        a, b = diff(prev_lon, target), diff(lon, target)
                        if (a > 0) != (b > 0) and abs(a) < 10 and abs(b) < 10:
                            t = bisect(lambda x: diff(pos(x, body)[0], target), jd - step, jd)
                            retro = " (retrograde)" if pos(t, body)[1] < 0 else ""
                            events.append((t, f"{tname} {aname} natal {nname} ({fmt(nlon)}){retro}"))
            prev_lon, prev_speed = lon, speed
    for t, text in sorted(events):
        print(f"  {dt_of(t):%a %Y-%m-%d %H:%M}  {text}")
    if not events:
        print("  nothing")


if __name__ == "__main__":
    main()
