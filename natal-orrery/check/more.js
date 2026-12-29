// The rules of src/world/more-core.js: Zi Wei Dou Shu against 40 made-up births worked out with the open library iztro 2.7 (check/ziwei.json),
// the Chinese calendar against known New Year days, and the rest against small worked cases. Plain node; exits nonzero on any failure.
const fs = require('fs'), path = require('path'), E = require('./engine.js'), R = require('./ziwei.json');
const XC = new Function(fs.readFileSync(path.join(__dirname, '../src/world/more-core.js'), 'utf8') + ';return XC')();
let failed = 0; const check = (name, ok, detail) => { console.log((ok ? 'ok  ' : 'FAIL') + ' ' + name + (detail !== undefined ? ' — ' + detail : '')); if (!ok) failed++; };
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b), near = (a, b, e = 1e-6) => Math.abs(a - b) < e, jdn = (y, m, d) => Date.UTC(y, m - 1, d) / 864e5 + 2440588;

{ let el = 0, st = 0, dec = 0, n = 0;
  for (const r of R) {
    const Z = XC.ziwei({ ys: r.ys, yb: r.yb, month: r.month, day: r.day, hour: r.h, fwd: r.f ? r.ys % 2 === 1 : r.ys % 2 === 0 }); if (Z.el[0] !== r.el) el++;
    for (const k in r.s) { n++; if (Z.stars[k] !== r.s[k]) st++; } for (const [b, from] of r.dec) if (Z.pal.find(p => p.b === b).from !== from) dec++;
  }
  check('Zi Wei: elements, stars and ten-year periods agree with iztro', !el && !st && !dec && n === 40 * 28, `${R.length} births, ${n} stars; off: ${el}, ${st}, ${dec}`);
  const L = R.map(r => { const j = jdn(r.y, r.m, r.d), q = XC.lunarDate(E.A, j); return q.day === r.day && q.month + (q.leap && q.day > 15 ? 1 : 0) === r.month && ((q.year - 4) % 10 + 10) % 10 === r.ys; });
  check('the Chinese date of each of those births agrees too', L.every(Boolean), `${L.filter(x => !x).length} off`);
  const NY = [[1950, 2, 17], [1985, 2, 20], [2000, 2, 5], [2020, 1, 25], [2023, 1, 22], [2033, 1, 31], [2034, 2, 19]];
  check('Chinese New Year falls on its day', NY.every(([y, m, d]) => { const a = XC.lunarDate(E.A, jdn(y, m, d)), b = XC.lunarDate(E.A, jdn(y, m, d) - 1); return a.year === y && a.month === 1 && a.day === 1 && !a.leap && b.year === y - 1 && b.month === 12; }));
  check('leap months: the 4th of 2020, the 2nd of 2023, the 11th of 2033', [[2020, 6, 1, 4], [2023, 4, 1, 2], [2033, 12, 25, 11]].every(([y, m, d, n]) => { const q = XC.lunarDate(E.A, jdn(y, m, d)); return q.leap && q.month === n; })); }

check('twelfth-parts begin at the sign itself and end with the sign before', near(XC.twelfth(30), 30) && near(XC.twelfth(32.5), 60) && near(XC.twelfth(59.999), 30 - 0.012, 1e-6));
check('the first degree of a sign belongs to its lord, and the eighth again', XC.monoLord(0.5) === 'mars' && XC.monoLord(1.5) === 'sun' && XC.monoLord(7.5) === 'mars' && XC.monoLord(300.5) === 'saturn');
{ const P = { sun: 19, moon: 50, mercury: 80, venus: 110, mars: 118, jupiter: 200, saturn: 21 }, Y = 365.2422, F = XC.balbillus(P, 'sun', true, Y), C = XC.balbillus(P, 'sun', false, Y), by = g => C.find(x => x.g === g);
  check('Balbillus: 129 full years, in zodiacal order from the light', near(F[6].to, 129) && eq(F.map(x => x.g), ['sun', 'saturn', 'moon', 'mercury', 'venus', 'mars', 'jupiter']));
  check('a planet on its exaltation loses nothing, and one opposite loses 180/365 of its years', near(by('sun').to - by('sun').from, 19) && near(by('mars').to - by('mars').from, 15 * (1 - 180 / Y)) && near(by('saturn').to - by('saturn').from, 30 * (1 - 180 / Y)));
  const at = d => XC.balbillus({ ...P, saturn: (201 + d) % 360 }, 'sun', false, Y).find(x => x.g === 'saturn'), len = d => (at(d).to - at(d).from) * Y;
  check('as Delphic Oracle has it: Saturn loses 30 days for each degree from 21° Libra, and in his fall keeps about half', near(len(0) - len(1), 30, 1e-6) && near(len(0) - len(100), 3000, 1e-6) && Math.abs(len(180) / len(0) - 0.5) < 0.01);
  check('sub-periods fill their period and begin with its own lord', C.every(x => x.sub[0].g === x.g && near(x.sub[6].to, x.to))); }
{ const WC = new Function(fs.readFileSync(path.join(__dirname, '../src/western/west-core.js'), 'utf8') + ';return WC')(), o = { tri: 'dorothean', bounds: Object.keys(WC.BOUNDS)[0] };
  check('the triplicity lords and the lords of the signs are those of the Western tab', [...Array(12).keys()].every(s => [true, false].every(day => { const w = WC.lordsAt(s * 30 + 1, day, o); return XC.tripLords(s, day)[0] === w.triplicity && XC.tripLords(s, day)[2] === w.partner && XC.monoLord(s * 30) === w.domicile; }))); }
check('triplicity lords change places by night', eq(XC.tripLords(0, true), ['sun', 'jupiter', 'saturn']) && eq(XC.tripLords(0, false), ['jupiter', 'sun', 'saturn']) && eq(XC.tripLords(3, false), ['mars', 'venus', 'moon']));
check('Bhrigu Bindu: forward from Rahu to the Moon, over the start of the zodiac too', near(XC.bhrigu(10, 50), 30) && near(XC.bhrigu(350, 30), 10) && near(XC.bhrigu(50, 10), 210));
check('badhaka: Aries the 11th, Taurus the 9th, Gemini the 7th', eq([0, 1, 2].map(l => XC.badhaka(l)), [{ house: 11, sign: 10 }, { house: 9, sign: 9 }, { house: 7, sign: 8 }]));
{ const n = s => [...Array(9)].map((_, i) => XC.pushkara(s * 30 + (i + .5) * 10 / 3).ninth ? i + 1 : 0).filter(Boolean); check('pushkara ninths by element', eq([0, 1, 2, 3, 4].map(n), [[7, 9], [3, 5], [6, 8], [1, 3], [7, 9]])); check('pushkara degrees by element', [20.5, 43.5, 83.5, 96.5].every(l => XC.pushkara(l).degree) && !XC.pushkara(21.5).degree); }
check('36 decans and 72 spirits, with ranks', XC.TEST.length === 36 && XC.TEST.filter(x => !x).length === 2 && XC.GOE.length === 72 && XC.GOE.every(g => g.name && g.office && !/undefined/.test(XC.rankOf(g.rank))));
check('Marax, spirit 21, is an earl and president', XC.GOE[20].name === 'Marax' && XC.rankOf(XC.GOE[20].rank) === 'earl and president', XC.rankOf(XC.GOE[20].rank));
check('the spirits run from Bael by day at 0° Aries to Andromalius by night at 30° Pisces', XC.goetic(0, true).name === 'Bael' && XC.goetic(359, true).name === 'Stolas' && XC.goetic(0, false).name === 'Phenex' && XC.goetic(359, false).name === 'Andromalius');
check('4Q186: light, dark and the part on the horizon make nine', [0, 5, 15, 29.9].every(d => { const p = XC.lightParts(d); return p.light + p.dark + 1 === 9; }) && XC.lightParts(15).light === 4);
check('4Q318: Adar opens and closes in Aries, two or three days to a sign', eq([1, 2, 3, 4, 5, 7, 8, 13, 14, 29, 30].map(d => XC.scrollMoon(12, d)), [0, 0, 1, 1, 2, 2, 3, 5, 5, 0, 0]) && XC.scrollMoon(1, 1) === 1);
check('Mandaean calendar: 1 Daula on 8 August 1934, the five days after Shumbulta, and 365 days round', eq(XC.mandaean(jdn(1934, 8, 8)), { month: 10, day: 1 }) && eq(XC.mandaean(jdn(1935, 4, 5)), { month: 5, extra: 1 }) && eq(XC.mandaean(jdn(1935, 4, 10)), { month: 6, day: 1 }) && eq(XC.mandaean(jdn(1935, 8, 8)), { month: 10, day: 1 }) && eq(XC.mandaean(jdn(1935, 2, 4)), { month: 4, day: 1 }));
process.exit(failed ? 1 : 0);
