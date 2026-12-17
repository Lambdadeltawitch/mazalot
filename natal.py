#!/usr/bin/env python3
"""
A natal chart in every system side by side (Swiss Ephemeris), as Markdown.

Run it through the wrapper beside this file:
  ./natal --chart PATH [--shift-minutes N] > natal-table.md
The chart file is a small JSON (see examples/chart.example.json); MAZALOT_CHART works instead of --chart.

Tropical (Placidus and whole-sign houses), sidereal (Lahiri) with nakshatra, pada, lord and deity,
Vedic whole-sign house, navamsa (D9) and draconic (mean node at 0 Aries); then the Jaimini chara
karakas, the Karakamsa, Rahu/Ketu and serpent nakshatras, gandanta, the Vimshottari dasha, the Pancha
Mahapurusha yogas and the points at the nodal bendings; the worship (D20) and past-karma (D60) charts
with their deities, the liberation markers and the sky at birth; with what changes if the birth time
is N minutes earlier than the chart's (default 55). Sources for the deity lists and the Algol ephemeris are in
the comments beside them.
"""
import argparse
import time
from datetime import datetime, timedelta, timezone

import swisseph as swe

import transits as T
from transits import EPHE_PATH, SIGNS

NAKSHATRAS = [
    ("Ashwini", "Ashvins"), ("Bharani", "Yama"), ("Krittika", "Agni"), ("Rohini", "Prajapati"),
    ("Mrigashira", "Soma"), ("Ardra", "Rudra"), ("Punarvasu", "Aditi"), ("Pushya", "Brihaspati"),
    ("Ashlesha", "Nagas"), ("Magha", "Pitris"), ("P.Phalguni", "Bhaga"), ("U.Phalguni", "Aryaman"),
    ("Hasta", "Savitar"), ("Chitra", "Tvashtar"), ("Swati", "Vayu"), ("Vishakha", "Indra-Agni"),
    ("Anuradha", "Mitra"), ("Jyeshtha", "Indra"), ("Mula", "Nirriti"), ("P.Ashadha", "Apas"),
    ("U.Ashadha", "Vishvadevas"), ("Shravana", "Vishnu"), ("Dhanishta", "Vasus"),
    ("Shatabhisha", "Varuna"), ("P.Bhadrapada", "Aja Ekapada"), ("U.Bhadrapada", "Ahirbudhnya"),
    ("Revati", "Pushan"),
]
NAK_LORDS = ["Ketu", "Venus", "Sun", "Moon", "Mars", "Rahu", "Jupiter", "Saturn", "Mercury"]
POINTS = [
    ("Sun", swe.SUN), ("Moon", swe.MOON), ("Mercury", swe.MERCURY), ("Venus", swe.VENUS),
    ("Mars", swe.MARS), ("Jupiter", swe.JUPITER), ("Saturn", swe.SATURN),
    ("Uranus", swe.URANUS), ("Neptune", swe.NEPTUNE), ("Pluto", swe.PLUTO),
    ("Chiron", swe.CHIRON), ("N.Node (mean)", swe.MEAN_NODE), ("N.Node (true)", swe.TRUE_NODE),
    ("Lilith (mean)", swe.MEAN_APOG), ("Lilith (interp.)", swe.INTP_APOG), ("Lilith (true)", swe.OSCU_APOG),
    ("Asteroid 1181 Lilith", swe.AST_OFFSET + 1181),  # needs ast1/se01181s.se1 (ephe.scryr.io/ephe/ast1/)
]
# D20 (vimshamsha): BPHS 6.18-21. Odd signs: 6.18-19; 6.18 as printed at enjoylearningsanskrit.com
# drops Jaya (third name), which the metre needs.
# Even signs: 6.20-21. Counted from Aries (movable), Sagittarius (fixed), Leo (dual).
D20_ODD = ("Kali Gauri Jaya Lakshmi Vijaya Vimala Sati Tara Jwalamukhi Shveta Lalita Bagalamukhi "
           "Pratyangira Shachi Raudri Bhavani Varada Jaya Tripura Sumukhi").split()
D20_EVEN = ("Daya Medha Chinnamasta Pishachini Dhumavati Matangi Bala Bhadra Aruna Anala Pingala "
            "Chuchuka Ghora Varahi Vaishnavi Sita Bhuvaneshvari Bhairavi Mangala Aparajita").split()
# D60 (shashtiamsha), BPHS 6.33-41: in order for odd signs, reversed for even. Translations differ, so
# both lists are printed. A: Santhanam's, as listed at barbarapijan.com/bpa/Varga/D60_Shashtyamsha.htm
# (its typos Kindara and Dhannayudha written Kinnara and Dandayudha).
# B: en.wikipedia.org/wiki/Shashtyamsha, with its natures.
D60_A = ("Ghora Rakshasa Deva Kubera Yaksha Kinnara Bhrashta Kulaghna Garala Vahni Maya Purishaka "
         "Apampathi Marutwan Kaala Sarpa Amrita Indu Mridu Komala Heramba Brahma Vishnu Maheshwara Deva "
         "Ardra Kalinasa Kshiteesa Kamalakara Gulika Mrityu Kaala Davagni Ghora Yama Kantaka Sudha Amrita "
         "Purnachandra Vishadagdha Kulanasa Vamshakshaya Utpata Kaala Saumya Komala Sheetala Karaladamshtra "
         "Chandramukhi Praveena Kaalpavaka Dandayudha Nirmala Saumya Krura Atisheetala Amrita Payodhi "
         "Brahmana Indurekha").split()
D60_B = [(n, "benefic" if c == "b" else "malefic") for n, c in (w.split(":") for w in (
    "Ghoransh:m Rakshasa:m Deva:b Kuber:b Rakshogana:b Kinnar:b Bhrshta:m Kulaghna:m Garala:m Agni:m "
    "Maya:m Yama:m Varuna:b Indra:b Kala:m Ahibhaga:b Amrtanshu:b Chandra:b Madu:b Komala:b Padma:b "
    "Vishnu:b Vagash:b Dingchar:b Dava:b Ardra:b Kalanasha:m Kshitish:b Kamalakar:b Manda:m Mrtyu:m "
    "Kala:m Davagni:m Ghora:m Maya:m Kantaka:m Sudha:b Amrta:b Poornachandra:b Vishpradima:m "
    "Kulanasha:m Mukhya:b Vanshakshya:m Utpata:m Kalroopa:b Saomaya:b Mrdu:b Sheetala:b Danshtrakara:m "
    "Indumukha:m Praveena:b Kalagni:m Dandayudha:b Nirmala:b Shubha:b Ashubha:b Atisheeta:b Sudhayoga:b "
    "Bhramana:m Indurekha:b").split())]  # spellings as on the page, diacritics dropped
# Jaimini's ishta devata from the 12th from the karakamsa: Upadesa Sutras 1.2.72-79 as quoted by
# secondary sources (primary text not seen); Mars has variants (Hanuman, Narasimha).
ISHTA = {"Sun": "Shiva", "Moon": "Gauri", "Mars": "Skanda", "Mercury": "Vishnu", "Venus": "Lakshmi",
         "Saturn": "Vishnu"}
SIGN_LORDS = ["Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury", "Venus", "Mars", "Jupiter", "Saturn",
              "Saturn", "Jupiter"]
# Algol primary minima: HJD 2445641.5135 + 2.86730431 E (TIDAK ephemeris, Jetsu 2021, arXiv 2005.13360;
# observed minima stay within -0.24/+0.15 d of it over 236 years). The eclipse lasts about 10 hours.
ALGOL_EPOCH, ALGOL_PERIOD = 2445641.5135, 2.86730431
CHALDEAN = ["Saturn", "Jupiter", "Mars", "Sun", "Venus", "Mercury", "Moon"]
DAY_RULERS = ["Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Sun"]  # swe.day_of_week: 0 = Monday
KARAKAS = ["Atmakaraka (soul)", "Amatyakaraka (career)", "Bhratrikaraka (allies, teachers)",
           "Matrikaraka (mother)", "Putrakaraka (children, students)", "Gnatikaraka (rivals)",
           "Darakaraka (partner)"]
# Pancha Mahapurusha: the planet in its own or exaltation sign (sidereal) in a kendra from the lagna.
MAHAPURUSHA = {"Mars": ("Ruchaka", {0, 7}, 9), "Mercury": ("Bhadra", {2, 5}, 5),
               "Jupiter": ("Hamsa", {8, 11}, 3), "Venus": ("Malavya", {1, 6}, 11),
               "Saturn": ("Shasha", {9, 10}, 6)}


def fmt(lon):
    minutes = round(lon % 360 * 60) % (360 * 60)
    sign, m = divmod(minutes, 30 * 60)
    return f"{m // 60:2d}°{m % 60:02d}' {SIGNS[sign]}"


def navamsa(sid):
    sign, pada = int(sid // 30), int(sid % 30 // (30 / 9))
    start = (sign, sign + 8, sign + 4)[sign % 3]
    return SIGNS[(start + pada) % 12]


def nakshatra(sid):
    i = int(sid // (360 / 27))
    pada = int(sid % (360 / 27) // (360 / 108)) + 1
    name, deity = NAKSHATRAS[i]
    return f"{name} {pada} ({NAK_LORDS[i % 9]}; {deity})"


def edge(sid, width):
    """Arcminutes to the nearer boundary of a division `width` degrees wide."""
    off = sid % 30 % width
    return min(off, width - off) * 60


def d20(sid):
    """(D20 sign index, goddess, arcminutes to the nearer boundary)."""
    sign, part = int(sid // 30), int(sid % 30 // 1.5)
    start = (0, 8, 4)[sign % 3]  # movable from Aries, fixed from Sagittarius, dual from Leo
    return (start + part) % 12, (D20_ODD if sign % 2 == 0 else D20_EVEN)[part], edge(sid, 1.5)


def d60(sid):
    """(D60 sign index, list-A deity, list-B deity and nature, arcminutes to the nearer boundary)."""
    sign, part = int(sid // 30), int(sid % 30 * 2)
    k = part if sign % 2 == 0 else 59 - part
    return (sign + part) % 12, D60_A[k], D60_B[k], edge(sid, 0.5)


def placidus_house(lon, cusps):
    for h in range(12):
        a, b = cusps[h], cusps[(h + 1) % 12]
        if (lon - a) % 360 < (b - a) % 360:
            return h + 1


def chart(ut):
    jd = swe.julday(*ut)
    ayan = swe.get_ayanamsa_ut(jd)
    cusps, ascmc = swe.houses(jd, T.BIRTH_LAT, T.BIRTH_LON, T.HOUSE_SYSTEM)
    pts = [(n, swe.calc_ut(jd, b)[0][0]) for n, b in POINTS]
    node = dict(pts)["N.Node (mean)"]
    pts.insert(12, ("S.Node (mean)", (node + 180) % 360))
    return ayan, cusps, [("Ascendant", ascmc[0]), ("Midheaven", ascmc[1])] + pts, node


def time_sensitive(ut, label):
    ayan, cusps, pts, node = chart(ut)
    sid = {n: (lon - ayan) % 360 for n, lon in pts}
    lagna = int(sid["Ascendant"] // 30)
    yogas = []
    for planet, (yoga, signs, _) in MAHAPURUSHA.items():
        s = int(sid[planet] // 30)
        house = (s - lagna) % 12 + 1
        if house in (1, 4, 7, 10) and (s in signs or s == MAHAPURUSHA[planet][2]):
            yogas.append(f"{yoga} ({planet} in {SIGNS[s]}, house {house})")
    d20_sign, goddess, _ = d20(sid["Ascendant"])
    return (f"| {label} | {fmt(dict(pts)['Ascendant'])} | {fmt(sid['Ascendant'])} "
            f"{nakshatra(sid['Ascendant'])} | {navamsa(sid['Ascendant'])} | "
            f"{SIGNS[d20_sign]} ({goddess}) | {', '.join(yogas) or 'none'} | {hora(ut)[1]} |")


def hora(ut):
    """(weekday ruler from sunrise, planetary hour ruler) at the chart's place for the time `ut`."""
    jd = swe.julday(*ut)
    geo = (T.BIRTH_LON, T.BIRTH_LAT, 0)
    event = lambda start, kind: swe.rise_trans(start, swe.SUN, kind, geo)[1][0]
    rise = event(jd - 1, swe.CALC_RISE)
    if event(rise + 0.01, swe.CALC_RISE) <= jd:
        rise = event(rise + 0.01, swe.CALC_RISE)
    sset = event(rise, swe.CALC_SET)
    nxt = event(sset, swe.CALC_RISE)
    day = DAY_RULERS[swe.day_of_week(rise)]
    if jd < sset:
        n = int((jd - rise) / ((sset - rise) / 12))
    else:
        n = 12 + int((jd - sset) / ((nxt - sset) / 12))
    return day, CHALDEAN[(CHALDEAN.index(day) + n) % 7]


def shown(sid):
    """The points the divisional tables list: everything but the true node, with Ketu named."""
    return [("Ketu (mean)" if n == "S.Node (mean)" else "Rahu (mean)" if n == "N.Node (mean)" else n, s)
            for n, s in sid.items() if n != "N.Node (true)"]


def worship_chart(sid):
    lagna = d20(sid["Ascendant"])[0]
    print("\n## Worship chart (D20)\n")
    print("The vimshamsha cuts each sign into twenty parts of 1°30', each under a goddess (BPHS 6.18-21), and is "
          f"read for devotion and practice. It rises in **{SIGNS[lagna]}** at the chart's birth time; the D20 lagna changes about "
          "every six minutes of birth time, so the houses depend on an accurate birth time, but the goddesses on the "
          "planets do not. Edge = arcminutes to the nearer boundary; under about 5' another ayanamsa could "
          "change the goddess.\n")
    print("| Point | D20 sign | D20 house | Goddess | Edge |")
    print("|---|---|---|---|---|")
    for n, s in shown(sid):
        sign, goddess, e = d20(s)
        print(f"| {n} | {SIGNS[sign]} | {(sign - lagna) % 12 + 1} | {goddess} | {e:.0f}' |")


def past_karma_chart(sid):
    print("\n## Past-karma chart (D60)\n")
    print("The shashtiamsha cuts each sign into sixty parts of 30', each with a named deity (BPHS 6.33-41), "
          "in order for odd signs and reversed for even ones. Translations disagree on the names from the "
          "fifth onward and shift by a slot from about the 42nd, so both lists are given: A is Santhanam's, "
          "B the Wikipedia list with its natures. The rising sign changes every "
          "two minutes of birth time, so only the planets and points are listed.\n")
    print("| Point | D60 sign | List A | List B (nature) | Edge |")
    print("|---|---|---|---|---|")
    for n, s in shown(sid):
        if n in ("Ascendant", "Midheaven"):
            continue
        sign, a, (b, nature), e = d60(s)
        print(f"| {n} | {SIGNS[sign]} | {a} | {b} ({nature}) | {e:.1f}' |")


def liberation(sid, ak, kk, lagna):
    graha = ["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "N.Node (mean)", "S.Node (mean)"]
    name = lambda n: {"N.Node (mean)": "Rahu", "S.Node (mean)": "Ketu"}.get(n, n)
    k = SIGNS.index(kk)
    twelfth = (k - 1) % 12
    there = [n for n in graha if SIGNS.index(navamsa(sid[n])) == twelfth]
    lord = SIGN_LORDS[twelfth]
    source = there or [lord]
    ishta = ", ".join(f"{name(p)}: {ISHTA.get(name(p), 'not in the checked list')}" for p in source)
    ak_sign = int(sid[ak] // 30)
    house = lambda n: (int(sid[n] // 30) - lagna) % 12 + 1
    moksha = {h: [name(n) for n in graha if house(n) == h] for h in (4, 8, 12)}
    lord12 = SIGN_LORDS[(lagna + 11) % 12]
    d9_lagna = SIGNS.index(navamsa(sid["Ascendant"]))
    ketu_d9 = (SIGNS.index(navamsa(sid["S.Node (mean)"])) - d9_lagna) % 12 + 1
    print("\n## Liberation markers\n")
    print("Jyotish looks for moksha in the 12th house, the 12th from the karakamsa and Ketu. Rows marked * "
          "depend on the exact birth time.\n")
    print("| Marker | In this chart |")
    print("|---|---|")
    print(f"| Atmakaraka in a moksha sign (Cancer, Scorpio, Pisces) | "
          f"{'Present' if ak_sign in (3, 7, 11) else 'Absent'}: {ak} in {SIGNS[ak_sign]} |")
    print(f"| Karakamsa | {kk} |")
    print(f"| 12th from the karakamsa | {SIGNS[twelfth]}: {', '.join(name(n) for n in there) or 'empty'}; "
          f"ruled by {lord} |")
    print(f"| Ishta devata (Jaimini: the planet there, else its lord) | {ishta} (Mars variants: Hanuman, "
          f"Narasimha) |")
    print(f"| Ketu in the 12th from the karakamsa (Jaimini's classic marker) | "
          f"{'Present' if SIGNS.index(navamsa(sid['S.Node (mean)'])) == twelfth else 'Absent'} |")
    print(f"| Rahu's nakshatra | {nakshatra(sid['N.Node (mean)'])} |")
    print("| Moksha houses occupied in the D1 (4th, 8th, 12th) * | "
          + "; ".join(f"{h}th: {', '.join(v) or 'empty'}" for h, v in moksha.items()) + " |")
    nth = lambda h: f"{h}{ {1: 'st', 2: 'nd', 3: 'rd'}.get(h, 'th') }"
    print(f"| Vimala yoga (12th lord in the 6th, 8th or 12th) * | "
          f"{'Present' if house(lord12) in (6, 8, 12) else 'Absent'}: {lord12} in the {nth(house(lord12))} |")
    print(f"| Ketu in a moksha house of the D9 * | "
          f"{'Present' if ketu_d9 in (4, 8, 12) else 'Absent'}: Ketu in the {nth(ketu_d9)} |")


def sky():
    jd = swe.julday(*T.BIRTH_UT)
    geo = (T.BIRTH_LON, T.BIRTH_LAT, 0)
    alt = lambda xx, t=jd: swe.azalt(t, swe.ECL2HOR, geo, 0, 10, xx[:3])[1]
    print("\n## The sky at birth\n")
    star = swe.fixstar2_ut("Algol", jd, 0)[0]
    peak = max(range(-720, 721), key=lambda m: alt(swe.fixstar2_ut("Algol", jd + m / 1440, 0)[0], jd + m / 1440))
    phase = (jd - ALGOL_EPOCH) % ALGOL_PERIOD
    from_min = min(phase, ALGOL_PERIOD - phase)
    trop = {n: swe.calc_ut(jd, b)[0] for n, b in POINTS[:10]}
    near, sep = min(((n, abs((xx[0] - star[0] + 180) % 360 - 180)) for n, xx in trop.items()), key=lambda t: t[1])
    when = f"{abs(peak) / 60:.1f} hours {'after' if peak > 0 else 'before'}"
    print(f"- **Algol** (Beta Persei, the demon's head) at {fmt(star[0]).strip()}, {alt(star):.0f}° above the "
          f"horizon; it culminates {when} the birth. Nearest planet: {near}, {sep:.1f}° away in longitude. "
          f"{phase:.2f} days after a primary minimum and {ALGOL_PERIOD - phase:.2f} before the next "
          f"(Jetsu's ephemeris, good to about ±0.2 days), so "
          f"{'at full brightness' if from_min > 0.25 else 'in or near eclipse'}.")
    day, hour = hora(T.BIRTH_UT)
    weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
    utc = datetime(*T.BIRTH_UT[:3], tzinfo=timezone.utc) + timedelta(hours=T.BIRTH_UT[3])
    civil = utc.astimezone(T.LOCAL_TZ).weekday()  # the date on the chart's local clock (chart "tz")
    print(f"- **Day and hour:** the planetary day runs from sunrise, so the birth falls on the day of the "
          f"**{day}** ({weekdays[DAY_RULERS.index(day)]}, though the calendar says {weekdays[civil]}), in the "
          f"planetary hour of **{hour}**.")
    sun, venus = trop["Sun"], trop["Venus"]
    elong = (venus[0] - sun[0] + 180) % 360 - 180
    t = jd
    while ((swe.calc_ut(t, swe.VENUS)[0][0] - swe.calc_ut(t, swe.SUN)[0][0] + 180) % 360 - 180) * elong > 0:
        t -= 1
    kind = "superior (behind the Sun)" if swe.calc_ut(t, swe.VENUS)[0][2] > 1 else "inferior (between Earth and Sun)"
    print(f"- **Venus** {abs(elong):.1f}° {'east' if elong > 0 else 'west'} of the Sun, an "
          f"{'evening' if elong > 0 else 'morning'} star, {jd - t:.0f} days after her {kind} conjunction "
          f"({'%04d-%02d-%02d' % swe.revjul(t)[:3]}).")
    up = sorted(((n, alt(xx)) for n, xx in trop.items() if alt(xx) > 0), key=lambda t: -t[1])
    print("- **Above the horizon:** " + ", ".join(f"{n} {a:.0f}°" for n, a in up) + ".")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--chart", help="natal chart JSON file (default: $MAZALOT_CHART)")
    ap.add_argument("--tz", help="IANA zone for the local calendar day (default: the chart's tz, else UTC)")
    ap.add_argument("--shift-minutes", type=float, default=55,
                    help="the last table compares the chart's birth time with this many minutes earlier (default 55)")
    args = ap.parse_args()
    T.set_chart(T.load_chart(args.chart), args.tz)
    BIRTH_UT = T.BIRTH_UT
    hname = T.HOUSE_NAMES.get(T.HOUSE_SYSTEM.decode(), T.HOUSE_SYSTEM.decode())
    swe.set_ephe_path(EPHE_PATH)
    swe.set_sid_mode(swe.SIDM_LAHIRI)
    ayan, cusps, pts, node = chart(BIRTH_UT)
    asc_sign = int(dict(pts)["Ascendant"] // 30)
    lagna = int((dict(pts)["Ascendant"] - ayan) % 360 // 30)

    print(f"# {T.CHART_NAME or 'Natal chart'}: every system side by side\n")
    print("Built by `natal` (Swiss Ephemeris; birth data from the chart file: "
          f"{BIRTH_UT[0]:04d}-{BIRTH_UT[1]:02d}-{BIRTH_UT[2]:02d} UT {BIRTH_UT[3]:.2f}h, {T.BIRTH_LAT:.2f}, "
          f"{T.BIRTH_LON:.2f}, {hname} houses). Lahiri ayanamsa {fmt(ayan).strip()[:-4]}. Draconic = tropical minus the mean "
          "North Node. Vedic house = whole sign from the sidereal lagna.\n")
    print(f"| Point | Tropical | {hname} | Whole sign | Sidereal | Nakshatra (pada; lord; deity) "
          "| Vedic house | D9 | Draconic |")
    print("|---|---|---|---|---|---|---|---|---|")
    for name, lon in pts:
        sid = (lon - ayan) % 360
        ph = "" if name in ("Ascendant", "Midheaven") else placidus_house(lon, cusps)
        ws = (int(lon // 30) - asc_sign) % 12 + 1
        vh = (int(sid // 30) - lagna) % 12 + 1
        print(f"| {name} | {fmt(lon)} | {ph} | {ws} | {fmt(sid)} | {nakshatra(sid)} | {vh} | "
              f"{navamsa(sid)} | {fmt(lon - node)} |")

    print(f"\n## {hname} house cusps\n")
    print("Tropical. The 1st and 7th are the Ascendant axis, the 10th and 4th the Midheaven axis.\n")
    print("| House | Cusp | House | Cusp |")
    print("|---|---|---|---|")
    for i in range(6):
        print(f"| {i + 1} | {fmt(cusps[i])} | {i + 7} | {fmt(cusps[i + 6])} |")

    sid = {n: (lon - ayan) % 360 for n, lon in pts}
    classical = ["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn"]
    ranked = sorted(classical, key=lambda n: -(sid[n] % 30))
    print("\n## Jaimini chara karakas\n")
    print("Ranked by degree within the sidereal sign, highest first; the birth time barely moves them.\n")
    for role, planet in zip(KARAKAS, ranked):
        print(f"- {role}: **{planet}** ({sid[planet] % 30:.2f}° into {SIGNS[int(sid[planet] // 30)]}, "
              f"D9 {navamsa(sid[planet])})")

    ak = ranked[0]
    kk = navamsa(sid[ak])
    there = [n for n in sid if n != ak and "true" not in n and navamsa(sid[n]) == kk]
    print("\n## Karakamsa\n")
    print(f"D9 sign of the Atmakaraka ({ak}): **{kk}**. Also in D9 {kk}: {', '.join(there) or 'nothing'}. "
          "The sign holds at either birth time; its D9 house depends on the D9 lagna.")

    print("\n## Rahu, Ketu and serpent nakshatras\n")
    print("Points in nakshatras ruled by Rahu or Ketu, or presided over by serpents (Ashlesha: the Nagas; "
          "U.Bhadrapada: Ahirbudhnya).\n")
    rows = []
    for n, s in sid.items():
        if n == "Midheaven" or "Node" in n:
            continue
        i = int(s // (360 / 27))
        if NAK_LORDS[i % 9] in ("Rahu", "Ketu") or NAKSHATRAS[i][0] in ("Ashlesha", "U.Bhadrapada"):
            rows.append(f"- {n}: {nakshatra(s)}" + (" (birth-time dependent)" if n == "Ascendant" else ""))
    print("\n".join(rows) or "- none")

    print("\n## Gandanta\n")
    print("Broad band: the last 3°20' of a water sign or the first 3°20' of a fire sign (stricter definitions use "
          "about a degree).\n")
    rows = []
    for n, s in sid.items():
        if n == "Midheaven" or "Node" in n:
            continue
        sign, deg = int(s // 30), s % 30
        if (sign in (3, 7, 11) and deg >= 30 - 10 / 3) or (sign in (0, 4, 8) and deg < 10 / 3):
            rows.append(f"- {n}: {fmt(s).strip()}")
    print("\n".join(rows) or "- none")

    print("\n## Vimshottari dasha\n")
    print("From the sidereal Moon only, so the birth time barely moves it; 365.25-day years, good to a few days.\n")
    years = {"Ketu": 7, "Venus": 20, "Sun": 6, "Moon": 10, "Mars": 7, "Rahu": 18, "Jupiter": 16,
             "Saturn": 19, "Mercury": 17}
    i = int(sid["Moon"] // (360 / 27))
    first = i % 9
    start = swe.julday(*T.BIRTH_UT) - (sid["Moon"] % (360 / 27)) / (360 / 27) * years[NAK_LORDS[first]] * 365.25
    now = swe.julday(*time.gmtime()[:3], 0)
    day = lambda jd: "%04d-%02d-%02d" % swe.revjul(jd)[:3]
    print("| Mahadasha | From | To |")
    print("|---|---|---|")
    for k in range(9):
        md = NAK_LORDS[(first + k) % 9]
        end = start + years[md] * 365.25
        if end > swe.julday(*T.BIRTH_UT) and start < now + 40 * 365.25:
            print(f"| {md}{' (current)' if start <= now < end else ''} | {day(start)} | {day(end)} |")
        if start <= now < end:
            current = (md, start)
        start = end
    md, a = current
    print(f"\nAntardashas of the current {md} mahadasha:\n")
    print("| Antardasha | From | To |")
    print("|---|---|---|")
    for k in range(9):
        ad = NAK_LORDS[(NAK_LORDS.index(md) + k) % 9]
        e = a + years[md] * years[ad] / 120 * 365.25
        print(f"| {md}–{ad}{' (current)' if a <= now < e else ''} | {day(a)} | {day(e)} |")
        a = e

    print("\n## At the nodal bendings\n")
    print("Points within 3° of a square to the mean nodal axis.\n")
    hits = [(n, abs((lon - node) % 180 - 90)) for n, lon in pts if "Node" not in n]
    hits = [f"- {n}: {off:.2f}° from exact" for n, off in hits if off <= 3]
    print("\n".join(hits) or "- none")

    worship_chart(sid)
    past_karma_chart(sid)
    liberation(sid, ak, kk, lagna)
    sky()

    print("\n## What depends on the birth time\n")
    print("| Time (UT) | Tropical Asc | Sidereal lagna | D9 lagna | D20 lagna | Mahapurusha yogas "
          "| Planetary hour |")
    print("|---|---|---|---|---|---|---|")
    hm = lambda h: "%02d:%02d" % divmod(round(h * 60) % 1440, 60)
    earlier = (*BIRTH_UT[:3], BIRTH_UT[3] - args.shift_minutes / 60)
    print(time_sensitive(BIRTH_UT, f"{hm(BIRTH_UT[3])} (chart)"))
    print(time_sensitive(earlier, f"{hm(earlier[3])} ({args.shift_minutes:g} min earlier)"))


if __name__ == "__main__":
    main()
