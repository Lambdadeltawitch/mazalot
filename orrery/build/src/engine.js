// Chart engine: live computation on top of Astronomy Engine (Don Cross).
(function (root) {
  const A = (typeof module !== 'undefined' && module.exports) ? require('./astronomy.node.js') : root.Astronomy;
  const SIGNS = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
  const NAK = ['Ashwini','Bharani','Krittika','Rohini','Mrigashira','Ardra','Punarvasu','Pushya','Ashlesha','Magha','Purva Phalguni','Uttara Phalguni','Hasta','Chitra','Swati','Vishakha','Anuradha','Jyeshtha','Mula','Purva Ashadha','Uttara Ashadha','Shravana','Dhanishta','Shatabhisha','Purva Bhadrapada','Uttara Bhadrapada','Revati'];
  const NAK_LORD = ['Ketu','Venus','Sun','Moon','Mars','Rahu','Jupiter','Saturn','Mercury'];
  const DASHA_YEARS = { Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17 };
  const D20_ODD = ['Kali','Gauri','Jaya','Lakshmi','Vijaya','Vimala','Sati','Tara','Jvalamukhi','Shveta','Lalita','Bagalamukhi','Pratyangira','Shachi','Raudri','Bhavani','Varada','Jaya','Tripura','Sumukhi'];
  const D20_EVEN = ['Daya','Medha','Chinnamasta','Pishachini','Dhumavati','Matangi','Bala','Bhadra','Aruna','Anala','Pingala','Chuchuka','Ghora','Varahi','Vaishnavi','Sita','Bhuvaneshvari','Bhairavi','Mangala','Aparajita'];
  const D12_DEI = ['Ganesha','Ashvini Kumaras','Yama','Ahi (the Serpent)'];
  const D24_DEI = ['Skandamata', 'Parashudhara', 'Anala', 'Vishvakarma', 'Bhaga', 'Mitra', 'Mahamaya', 'Antaka', 'Vrishadhvaja', 'Govindarupini', 'Madana', 'Bhima'];
  const D60_DEI = ['Ghora', 'Rakshasa', 'Deva', 'Kubera', 'Yaksha', 'Kinnara', 'Bhrashta', 'Kulaghna', 'Garala', 'Vahni', 'Maya', 'Purishaka', 'Apampati', 'Marutvan', 'Kala', 'Sarpa', 'Amrita', 'Indu', 'Mridu', 'Komala', 'Heramba', 'Brahma', 'Vishnu', 'Maheshvara', 'Deva', 'Ardra', 'Kalinasha', 'Kshitisha', 'Kamalakara', 'Gulika', 'Mrityu', 'Kala', 'Davagni', 'Ghora', 'Yama', 'Kantaka', 'Sudha', 'Amrita', 'Purnachandra', 'Vishadagdha', 'Kulanasha', 'Vamshakshaya', 'Utpata', 'Kalarupa', 'Saumya', 'Komala', 'Shitala', 'Karaladamshtra', 'Chandramukhi', 'Pravina', 'Kalapavaka', 'Dandayudha', 'Nirmala', 'Saumya', 'Krura', 'Atishitala', 'Amrita', 'Payodhi', 'Bhramana', 'Chandrarekha'];
  const BODY = { Sun: A.Body.Sun, Moon: A.Body.Moon, Mercury: A.Body.Mercury, Venus: A.Body.Venus, Mars: A.Body.Mars, Jupiter: A.Body.Jupiter, Saturn: A.Body.Saturn, Uranus: A.Body.Uranus, Neptune: A.Body.Neptune, Pluto: A.Body.Pluto };
  const PLANETS = Object.keys(BODY);
  const YEAR = 365.2422;
  const norm = x => ((x % 360) + 360) % 360;
  const d2r = Math.PI / 180, r2d = 180 / Math.PI;
  const time = date => A.MakeTime(date);
  function lon(name, t) {
    const v = name === 'Moon' ? A.GeoMoon(t) : A.GeoVector(BODY[name], t, true);
    return norm(A.Ecliptic(v).elon);
  }
  function speed(name, t) { const h = 0.01; const a = lon(name, t.AddDays(-h)), b = lon(name, t.AddDays(h)); return (((b - a + 540) % 360) - 180) / (2 * h); }
  const Tc = t => t.tt / 36525;
  function meanNode(t) { const T = Tc(t); return norm(125.0445479 - 1934.1362891 * T + 0.0020754 * T * T + T ** 3 / 467441 - T ** 4 / 60616000); }
  // Mean apogee of the Moon's orbit, projected from the mean orbit plane (inclination 5.145°) onto the ecliptic.
  function meanLilith(t) { const T = Tc(t); const apo = norm(83.3532465 + 4069.0137287*T - 0.0103200*T*T - T**3/80053 + T**4/18999000 + 180); const node = meanNode(t), i = 5.145396*d2r, u = (apo - node)*d2r; return norm(node + Math.atan2(Math.cos(i)*Math.sin(u), Math.cos(u))*r2d); }
  function trueNode(t) {
    const s = A.GeoMoonState(t), rot = A.Rotation_EQJ_ECT(t);
    const p = A.RotateVector(rot, new A.Vector(s.x, s.y, s.z, t)), v = A.RotateVector(rot, new A.Vector(s.vx, s.vy, s.vz, t));
    const hx = p.y * v.z - p.z * v.y, hy = p.z * v.x - p.x * v.z;
    return norm(Math.atan2(hx, -hy) * r2d);
  }
  // Osculating (true) Black Moon Lilith: apogee of the instantaneous geocentric Kepler orbit of the Moon,
  // from the eccentricity vector. mu = GM(Earth) + GM(Moon) in AU^3/day^2 (counted once).
  const MU_EM = (398600.4418 + 4902.800066) * 86400 * 86400 / Math.pow(149597870.7, 3);
  function trueLilith(t) {
    const s = A.GeoMoonState(t), rot = A.Rotation_EQJ_ECT(t);
    const p = A.RotateVector(rot, new A.Vector(s.x, s.y, s.z, t)), v = A.RotateVector(rot, new A.Vector(s.vx, s.vy, s.vz, t));
    const r = Math.hypot(p.x, p.y, p.z), v2 = v.x * v.x + v.y * v.y + v.z * v.z, rv = p.x * v.x + p.y * v.y + p.z * v.z;
    const k = (v2 - MU_EM / r) / MU_EM, ex = k * p.x - rv * v.x / MU_EM, ey = k * p.y - rv * v.y / MU_EM;
    return norm(Math.atan2(ey, ex) * r2d + 180);
  }
  const obliq = t => A.e_tilt(t).tobl;
  function lahiri(t) { const T = Tc(t); return 23.85306 + (5029.0966 * T + 1.11113 * T * T) / 3600; }
  function angles(t, lat, lng) {
    const ramc = norm(A.SiderealTime(t) * 15 + lng), e = obliq(t) * d2r, R = ramc * d2r, ph = lat * d2r;
    const mc = norm(Math.atan2(Math.sin(R), Math.cos(R) * Math.cos(e)) * r2d);
    const asc = norm(Math.atan2(Math.cos(R), -(Math.sin(R) * Math.cos(e) + Math.tan(ph) * Math.sin(e))) * r2d);
    return { mc, asc, ramc, e };
  }
  function placidus(t, lat, lng) {
    const { mc, asc, ramc, e } = angles(t, lat, lng), ph = lat * d2r;
    function cusp(off, frac, above) {
      let ra = ramc + off;
      for (let i = 0; i < 80; i++) {
        const lam = Math.atan2(Math.sin(ra * d2r), Math.cos(ra * d2r) * Math.cos(e));
        const dec = Math.asin(Math.sin(e) * Math.sin(lam));
        let x = -Math.tan(ph) * Math.tan(dec); if (Math.abs(x) > 1) return NaN; /* circumpolar: Placidus undefined */
        const ad = Math.asin(-x) * r2d, sa = above ? 90 + ad : 90 - ad;
        const nw = above ? ramc + frac * sa : ramc + 180 - frac * sa;
        if (Math.abs(nw - ra) < 1e-8) { ra = nw; break; } ra = nw;
      }
      return norm(Math.atan2(Math.sin(ra * d2r), Math.cos(ra * d2r) * Math.cos(e)) * r2d);
    }
    const c = { 1: asc, 10: mc, 4: norm(mc + 180), 7: norm(asc + 180), 11: cusp(30, 1 / 3, true), 12: cusp(60, 2 / 3, true), 2: cusp(120, 2 / 3, false), 3: cusp(150, 1 / 3, false) };
    c[5] = norm(c[11] + 180); c[6] = norm(c[12] + 180); c[8] = norm(c[2] + 180); c[9] = norm(c[3] + 180);
    return [1,2,3,4,5,6,7,8,9,10,11,12].map(h => c[h]);
  }
  function houseOf(l, cusps) { for (let h = 0; h < 12; h++) { const a = cusps[h], b = cusps[(h + 1) % 12]; if (norm(l - a) < norm(b - a)) return h + 1; } return 12; }
  const sign = l => SIGNS[Math.floor(norm(l) / 30)];
  const degIn = l => norm(l) % 30;
  function nak(sid) { const i = Math.floor(norm(sid) / (40 / 3)); return { i, name: NAK[i], pada: Math.floor((norm(sid) % (40 / 3)) / (10 / 3)) + 1, lord: NAK_LORD[i % 9] }; }
  function varga(sid, n) {
    sid = norm(sid); const s = Math.floor(sid / 30), d = sid % 30;
    if (n === 1) return { sign: s, part: 0 };
    if (n === 9) return { sign: Math.floor(sid * 9 / 30) % 12, part: Math.floor(d / (10 / 3)) };
    if (n === 10) { const p = Math.floor(d / 3); return { sign: (s % 2 === 0 ? s + p : s + 8 + p) % 12, part: p }; }
    if (n === 12) { const p = Math.floor(d / 2.5); return { sign: (s + p) % 12, part: p, deity: D12_DEI[p % 4], edge: Math.min(d - p * 2.5, (p + 1) * 2.5 - d) }; }
    if (n === 16) { const p = Math.floor(d / 1.875); return { sign: ([0, 4, 8][s % 3] + p) % 12, part: p, edge: Math.min(d - p * 1.875, (p + 1) * 1.875 - d) }; }
    if (n === 40) { const p = Math.floor(d / 0.75); return { sign: ((s % 2 === 0 ? 0 : 6) + p) % 12, part: p, edge: Math.min(d - p * 0.75, (p + 1) * 0.75 - d) }; }
    if (n === 20) { const p = Math.floor(d / 1.5); const start = [0, 8, 4][s % 3]; return { sign: (start + p) % 12, part: p, deity: (s % 2 === 0 ? D20_ODD : D20_EVEN)[p], edge: Math.min(d - p * 1.5, (p + 1) * 1.5 - d) }; }
    if (n === 24) { const p = Math.floor(d / 1.25); return { sign: ((s % 2 === 0 ? 4 : 3) + p) % 12, part: p, deity: D24_DEI[s % 2 === 0 ? p % 12 : 11 - (p % 12)], edge: Math.min(d - p * 1.25, (p + 1) * 1.25 - d) }; }
    if (n === 30) { const T = s % 2 === 0 ? [[5, 0, 'Agni: her eyes'], [10, 10, 'Vayu: her ears'], [18, 8, 'Indra: her waist'], [25, 2, 'Kubera: her nose'], [30, 6, 'Varuna: her shins']] : [[5, 1, 'Varuna: her shins'], [12, 5, 'Kubera: her nose'], [20, 11, 'Indra: her waist'], [25, 9, 'Vayu: her ears'], [30, 7, 'Agni: her eyes']]; let lo = 0; for (let i = 0; i < 5; i++) { const [hi, sg, nm] = T[i]; if (d < hi) return { sign: sg, part: i, deity: nm, edge: Math.min(d - lo, hi - d) }; lo = hi; } }
    if (n === 60) { const p = Math.floor(d * 2); return { sign: (s + p) % 12, part: p, deity: D60_DEI[s % 2 === 0 ? p : 59 - p], edge: Math.min(d - p / 2, (p + 1) / 2 - d) }; }
    if (n === 2) { const p = d < 15 ? 0 : 1; return { sign: ((s % 2 === 0) === (p === 0)) ? 4 : 3, part: p, edge: Math.min(d - p * 15, (p + 1) * 15 - d) }; }
    if (n === 3) { const p = Math.floor(d / 10); return { sign: (s + 4 * p) % 12, part: p, edge: Math.min(d - p * 10, (p + 1) * 10 - d) }; }
    if (n === 4) { const p = Math.floor(d / 7.5); return { sign: (s + 3 * p) % 12, part: p, edge: Math.min(d - p * 7.5, (p + 1) * 7.5 - d) }; }
    if (n === 5) { const p = Math.floor(d / 6); return { sign: (s % 2 === 0 ? [0, 10, 8, 2, 6] : [1, 5, 11, 9, 7])[p], part: p, edge: Math.min(d - p * 6, (p + 1) * 6 - d) }; }
    if (n === 6) { const p = Math.floor(d / 5); return { sign: ((s % 2 === 0 ? 0 : 6) + p) % 12, part: p, edge: Math.min(d - p * 5, (p + 1) * 5 - d) }; }
    if (n === 7) { const w = 30 / 7, p = Math.floor(d / w); return { sign: ((s % 2 === 0 ? s : s + 6) + p) % 12, part: p, edge: Math.min(d - p * w, (p + 1) * w - d) }; }
    if (n === 8) { const p = Math.floor(d / 3.75); return { sign: ([0, 8, 4][s % 3] + p) % 12, part: p, edge: Math.min(d - p * 3.75, (p + 1) * 3.75 - d) }; }
    if (n === 11 || n === 81 || n === 108) { const w = 30 / n, p = Math.floor(d / w); return { sign: Math.floor(sid / w) % 12, part: p, edge: Math.min(d - p * w, (p + 1) * w - d) }; }
    if (n === 27) { const w = 30 / 27, p = Math.floor(d / w); return { sign: ([0, 3, 6, 9][s % 4] + p) % 12, part: p, edge: Math.min(d - p * w, (p + 1) * w - d) }; }
    if (n === 45) { const w = 30 / 45, p = Math.floor(d / w); return { sign: ([0, 4, 8][s % 3] + p) % 12, part: p, edge: Math.min(d - p * w, (p + 1) * w - d) }; }
    if (n === 144) { const p1 = Math.floor(d / 2.5), l12 = ((s + p1) % 12) * 30 + (d - p1 * 2.5) * 12, s2 = Math.floor(l12 / 30), d2 = l12 % 30, p2 = Math.floor(d2 / 2.5); return { sign: (s2 + p2) % 12, part: p1 * 12 + p2, edge: Math.min(d2 - p2 * 2.5, (p2 + 1) * 2.5 - d2) / 12 }; }
    throw new Error('varga ' + n);
  }
  function gandanta(sid) { const s = Math.floor(norm(sid) / 30), d = norm(sid) % 30; return ([3, 7, 11].includes(s) && d >= 80 / 3) || ([0, 4, 8].includes(s) && d < 10 / 3); }
  function sep(a, b) { const d = Math.abs(norm(a - b)); return Math.min(d, 360 - d); }
  const ASPECTS = [['Conjunction', 0, '☌'], ['Sextile', 60, '⚹'], ['Square', 90, '□'], ['Trine', 120, '△'], ['Opposition', 180, '☍']];
  function aspect(a, b, orb) { const s = sep(a, b); for (const [n, ang, g] of ASPECTS) if (Math.abs(s - ang) <= orb) return { type: n, glyph: g, exact: ang, orb: Math.abs(s - ang) }; return null; }
  // A full chart at a moment and place.
  function chart(date, lat, lng, opts = {}) {
    const t = time(date), ay = lahiri(t), ang = angles(t, lat, lng);
    let cusps = placidus(t, lat, lng), wholeSign = false;
    if (cusps.some(c => !isFinite(c))) { wholeSign = true; const s0 = Math.floor(ang.asc / 30); cusps = [...Array(12)].map((_, i) => ((s0 + i) % 12) * 30); } // Placidus undefined near the polar circles: whole-sign fallback
    const pts = {};
    for (const p of PLANETS) pts[p] = { lon: lon(p, t), speed: speed(p, t) };
    pts['North Node'] = { lon: opts.trueNode === false ? meanNode(t) : trueNode(t) };
    pts['South Node'] = { lon: norm(pts['North Node'].lon + 180) };
    pts['Mean Node'] = { lon: meanNode(t) };
    pts['Lilith'] = { lon: meanLilith(t) };
    pts['True Lilith'] = { lon: trueLilith(t) };
    pts['Ascendant'] = { lon: ang.asc }; pts['Midheaven'] = { lon: ang.mc };
    for (const k in pts) { const P = pts[k]; P.sid = norm(P.lon - ay); P.house = houseOf(P.lon, cusps); P.sign = sign(P.lon); P.deg = degIn(P.lon); P.nak = nak(P.sid); P.retro = P.speed !== undefined && P.speed < 0; }
    return { date, t, lat, lng, cusps, wholeSign, ayanamsa: ay, pts };
  }
  // Vimshottari from the Moon's sidereal longitude.
  function vimshottari(birthDate, moonSid) {
    const nk = nak(moonSid), lords = NAK_LORD, start = nk.i % 9;
    const frac = (norm(moonSid) % (40 / 3)) / (40 / 3);
    const out = []; let cursor = birthDate.getTime() - frac * DASHA_YEARS[lords[start]] * YEAR * 864e5;
    for (let k = 0; k < 18; k++) {
      const lord = lords[(start + k) % 9], yrs = DASHA_YEARS[lord], begin = cursor, end = cursor + yrs * YEAR * 864e5;
      const antar = []; let c2 = begin;
      for (let j = 0; j < 9; j++) { const al = lords[(start + k + j) % 9], len = yrs * DASHA_YEARS[al] / 120 * YEAR * 864e5; antar.push({ lord: al, start: new Date(c2), end: new Date(c2 + len) }); c2 += len; }
      out.push({ lord, start: new Date(begin), end: new Date(end), antar }); cursor = end;
    }
    return out;
  }
  // Secondary progression: one day per year; angles by solar arc in the Midheaven.
  function progressed(birthDate, lat, lng, onDate, natal) {
    const age = (onDate - birthDate) / 864e5 / YEAR, pd = new Date(birthDate.getTime() + age * 864e5);
    const c = chart(pd, lat, lng, { trueNode: false });
    const arc = norm(c.pts.Sun.lon - natal.pts.Sun.lon), mc = norm(natal.pts.Midheaven.lon + arc), e = obliq(natal.t) * d2r;
    const ramc = norm(Math.atan2(Math.sin(mc * d2r) * Math.cos(e), Math.cos(mc * d2r)) * r2d) * d2r, ph = lat * d2r;
    const asc = norm(Math.atan2(Math.cos(ramc), -(Math.sin(ramc) * Math.cos(e) + Math.tan(ph) * Math.sin(e))) * r2d);
    c.pts.Midheaven.lon = mc; c.pts.Ascendant.lon = asc;
    for (const k in c.pts) { const P = c.pts[k]; P.house = houseOf(P.lon, natal.cusps); P.sign = sign(P.lon); P.deg = degIn(P.lon); }
    c.age = age; c.arc = arc; c.progDate = pd; c.elong = norm(c.pts.Moon.lon - c.pts.Sun.lon);
    return c;
  }
  function solarReturn(natalSunLon, year, lat, lng) {
    const est = norm(natalSunLon - 280.46) / 0.98565; // approx. days after Jan 1; search a window around it
    const t = A.SearchSunLongitude(natalSunLon, A.MakeTime(new Date(Date.UTC(year, 0, 1) + (est - 6) * 864e5)), 14);
    return chart(t.date, lat, lng);
  }
  function moonPhase(date) { const el = A.MoonPhase(time(date)); return { elong: el, tithi: Math.floor(el / 12) + 1, waxing: el < 180, phase: ['New','Crescent','First quarter','Gibbous','Full','Disseminating','Last quarter','Balsamic'][Math.floor(el / 45)] }; }
  const CHALDEAN = ['Saturn','Jupiter','Mars','Sun','Venus','Mercury','Moon'];
  const DAY_RULER = ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'];
  function planetaryHours(date, lat, lng) {
    // date: any moment on the local day; returns the 24 hours from sunrise that day.
    const obs = new A.Observer(lat, lng, 0), dayStart = new Date(date); dayStart.setHours(0, 0, 0, 0);
    const rise = A.SearchRiseSet(A.Body.Sun, obs, +1, A.MakeTime(dayStart), 1), set = rise && A.SearchRiseSet(A.Body.Sun, obs, -1, rise, 1), rise2 = set && A.SearchRiseSet(A.Body.Sun, obs, +1, set, 1);
    if (!rise || !set || !rise2) return null; // the Sun does not rise or set here today
    const ruler = DAY_RULER[dayStart.getDay()], idx = CHALDEAN.indexOf(ruler), hrs = [];
    const dl = (set.date - rise.date) / 12, nl = (rise2.date - set.date) / 12;
    for (let i = 0; i < 24; i++) { const s = i < 12 ? new Date(rise.date.getTime() + i * dl) : new Date(set.date.getTime() + (i - 12) * nl); const len = i < 12 ? dl : nl; hrs.push({ n: i < 12 ? 'D' + (i + 1) : 'N' + (i - 11), ruler: CHALDEAN[(idx + i) % 7], start: s, end: new Date(s.getTime() + len) }); }
    return { ruler, sunrise: rise.date, sunset: set.date, nextSunrise: rise2.date, hours: hrs };
  }
  // Mean Lilith returning to natal degree +/- angle: dates within a span.
  function lilithCrossings(natalLilith, fromDate, toDate, angleList) {
    const out = [], rate = 4069.0137287 / 36525; // deg/day
    for (const ang of angleList) {
      const target = norm(natalLilith + ang); let t = time(fromDate);
      const d0 = norm(target - meanLilith(t)); let jd = t.ut + d0 / rate;
      while (true) {
        for (let k = 0; k < 4; k++) { const tt = A.MakeTime(new Date(Date.UTC(2000, 0, 1, 12) + jd * 864e5)); jd += (((target - meanLilith(tt) + 540) % 360) - 180) / rate; }
        const dt = new Date(Date.UTC(2000, 0, 1, 12) + jd * 864e5); if (dt > toDate) break;
        out.push({ angle: ang, date: dt }); jd += 360 / rate;
      }
    }
    return out.sort((a, b) => a.date - b.date);
  }
  const fmt = (l, sec) => { l = norm(l); const s = Math.floor(l / 30), d = l - s * 30; let D = Math.floor(d), m = (d - D) * 60, M = Math.floor(m), S = Math.round((m - M) * 60); if (!sec) { M = Math.round(m); S = 0; } if (S === 60) { S = 0; M++; } if (M === 60) { M = 0; D++; } return String(D).padStart(2, '0') + '°' + String(M).padStart(2, '0') + '′' + (sec ? String(S).padStart(2, '0') + '″' : '') + ' ' + SIGNS[s]; };
  const API = { A, SIGNS, NAK, NAK_LORD, PLANETS, chart, vimshottari, progressed, solarReturn, moonPhase, planetaryHours, lilithCrossings, varga, gandanta, aspect, sep, nak, sign, degIn, norm, fmt, lahiri, meanLilith, trueLilith, meanNode, trueNode, houseOf, time, YEAR, ASPECTS };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.Chart = API;
})(typeof window !== 'undefined' ? window : globalThis);
