// The rules of src/world/more-core.js against small worked cases. Plain node; exits nonzero on any failure.
const fs = require('fs'), path = require('path');
const XC = new Function(fs.readFileSync(path.join(__dirname, '../src/world/more-core.js'), 'utf8') + ';return XC')();
let failed = 0; const check = (name, ok, detail) => { console.log((ok ? 'ok  ' : 'FAIL') + ' ' + name + (detail !== undefined ? ' — ' + detail : '')); if (!ok) failed++; };
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b), near = (a, b, e = 1e-6) => Math.abs(a - b) < e;

{ const P = { sun: 19, moon: 50, mercury: 80, venus: 110, mars: 118, jupiter: 200, saturn: 21 }, Y = 365.2422, F = XC.balbillus(P, 'sun', true, Y), C = XC.balbillus(P, 'sun', false, Y), by = g => C.find(x => x.g === g);
  check('Balbillus: 129 full years, in zodiacal order from the light', near(F[6].to, 129) && eq(F.map(x => x.g), ['sun', 'saturn', 'moon', 'mercury', 'venus', 'mars', 'jupiter']));
  check('a planet on its exaltation loses nothing, and one opposite loses 180/365 of its years', near(by('sun').to - by('sun').from, 19) && near(by('mars').to - by('mars').from, 15 * (1 - 180 / Y)) && near(by('saturn').to - by('saturn').from, 30 * (1 - 180 / Y)));
  const at = d => XC.balbillus({ ...P, saturn: (201 + d) % 360 }, 'sun', false, Y).find(x => x.g === 'saturn'), len = d => (at(d).to - at(d).from) * Y;
  check('as Delphic Oracle has it: Saturn loses 30 days for each degree from 21° Libra, and in his fall keeps about half', near(len(0) - len(1), 30, 1e-6) && near(len(0) - len(100), 3000, 1e-6) && Math.abs(len(180) / len(0) - 0.5) < 0.01);
  check('sub-periods fill their period and begin with its own lord', C.every(x => x.sub[0].g === x.g && near(x.sub[6].to, x.to))); }
process.exit(failed ? 1 : 0);
