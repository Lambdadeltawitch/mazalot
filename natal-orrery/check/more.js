// The rules of src/world/more-core.js against small worked cases. Plain node; exits nonzero on any failure.
const fs = require('fs'), path = require('path');
const XC = new Function(fs.readFileSync(path.join(__dirname, '../src/world/more-core.js'), 'utf8') + ';return XC')();
let failed = 0; const check = (name, ok, detail) => { console.log((ok ? 'ok  ' : 'FAIL') + ' ' + name + (detail !== undefined ? ' — ' + detail : '')); if (!ok) failed++; };
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b), near = (a, b, e = 1e-6) => Math.abs(a - b) < e;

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
process.exit(failed ? 1 : 0);
