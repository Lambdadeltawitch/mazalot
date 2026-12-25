"""Reference values from Swiss Ephemeris for check/western.js, at random made-up moments and places.
Usage: swe_western.py EPHE_DIR OUT.json
  cross: every passage of a planet over a degree within 900 days; pt: Vertex and East Point; star: heliacal risings and settings."""
import json
import random
import sys

import swisseph as swe

swe.set_ephe_path(sys.argv[1])
random.seed(25)
out = {"cross": [], "pt": [], "star": []}
wrap = lambda x: (x + 180) % 360 - 180
for name, body in (("Sun", 0), ("Mercury", 2), ("Venus", 3), ("Mars", 4), ("Jupiter", 5), ("Saturn", 6), ("Pluto", 9)):
    lon = lambda jd: swe.calc_ut(jd, body, swe.FLG_SWIEPH)[0][0]
    for _ in range(5):
        start = swe.julday(random.randint(1950, 2050), random.randint(1, 12), 1)
        target = random.random() * 360 if body < 5 else (lon(start) + random.uniform(-3, 20)) % 360
        hits, x, v = [], start, wrap(lon(start) - target)
        while x < start + 900:
            y = min(x + 0.05, start + 900)
            w = wrap(lon(y) - target)
            if v * w <= 0 and abs(v - w) < 90:
                lo, hi = x, y
                for _ in range(40):
                    mid = (lo + hi) / 2
                    if wrap(lon(mid) - target) * v > 0:
                        lo = mid
                    else:
                        hi = mid
                hits.append(round(lo, 6))
            x, v = y, w
            if y >= start + 900:
                break
        out["cross"].append({"b": name, "from": start, "lon": round(target, 6), "jd": hits})
for _ in range(60):
    jd, lat, lng = swe.julday(random.randint(1900, 2050), random.randint(1, 12), random.randint(1, 28), random.random() * 24), random.uniform(-64, 64), random.uniform(-180, 180)
    out["pt"].append({"jd": round(jd, 6), "lat": round(lat, 4), "lng": round(lng, 4), "vx": 0, "ep": 0})
    r = out["pt"][-1]
    am = swe.houses(r["jd"], r["lat"], r["lng"], b"P")[1]
    r["vx"], r["ep"] = round(am[3], 5), round(am[4], 5)
atmo, obs = [1013.25, 15, 40, 0.25], [36, 1, 0, 1, 0, 0]
for star in ("Sirius", "Vega", "Aldebaran", "Spica", "Antares", "Regulus", "Alphecca", "Algol"):
    pos = swe.fixstar2_ut(star, 2451910.5, swe.FLG_SWIEPH | swe.FLG_EQUATORIAL)[0]
    for lat in (30, 40, -34):
        row = {"n": star, "mag": round(swe.fixstar2_mag(star)[0], 2), "ra": round(pos[0], 4), "dec": round(pos[1], 4), "lat": lat, "lng": 10}
        for key, ev in (("rise", swe.HELIACAL_RISING), ("set", swe.HELIACAL_SETTING)):
            row[key] = round(swe.heliacal_ut(2451910.5, [10, lat, 100], atmo, obs, star, ev, swe.FLG_SWIEPH)[0], 3)
        out["star"].append(row)
with open(sys.argv[2], "w") as f:
    f.write("{\n" + ",\n".join(json.dumps(k) + ": [\n" + ",\n".join(json.dumps(r) for r in v) + "\n]" for k, v in out.items()) + "\n}\n")
