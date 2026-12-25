// Holds the dasha rules (src/jyotish/dasha-core.js) to sequences computed by PyJHora 5 (AGPL-3.0) for 40 random skies of no one's birth.
// Left out of dashas.json: rows where PyJHora departs from its own stated rule for the stronger of two lords, and one where it measures combustion across 0 Aries the long way round.
// Ayu and Varsha Narayana have no reference rows (PyJHora marks its Ayu unfinished, and seeds the other from the wrong lagna), so only their shape is checked.
// Usage: node check/dashas.js
const fs = require('fs'), path = require('path');
const src = f => fs.readFileSync(path.join(__dirname, '../src/jyotish/' + f), 'utf8'), { DX, DR } = new Function(src('dasha-core.js') + src('dasha-rare.js') + '; return { DX, DR };')();
const word = q => (q.g || (q.s != null ? q.s : q.n != null ? 'n' + q.n : 'v' + q.v));
let bad = 0, n = 0; const seen = {};
for (const [i, c] of JSON.parse(fs.readFileSync(path.join(__dirname, 'dashas.json'), 'utf8')).entries()) for (const k in c.want) {
  let ok, got; n++; seen[k] = (seen[k] || 0) + 1;
  if (DX.STAR[k]) { const s = DX.starStart(k, c.P.moon), [g, y] = DX.STAR[k].L[s.i], [wg, wy] = c.want[k].split(' '); got = `${g} ${(s.gone * y).toFixed(2)}`; ok = g === wg && Math.abs(s.gone * y - wy) < 0.03; }
  else if (DR.RUN[k]) { // a list of main periods, then the sub-periods of the first
    const R = DR.RUN[k](c.P, c), [md, sb] = c.want[k].split(' | '), same = (L, w, f) => { const W = w.split(' ').map(z => z.split(':')); return L.length >= W.length && W.every(([a, y], j) => String(word(L[j])) === a && Math.abs(f(L[j]) - y) < 0.02); };
    const S1 = R.sub(R.md[0]), T = S1.reduce((a, q) => a + q.w, 0); ok = same(R.md, md, q => q.y) && same(S1, sb, q => q.w / T * R.md[0].y); got = R.md.map(q => word(q) + ':' + q.y.toFixed(2)).join(' ');
  }
  else { const R = DX.SIGN[k](c.P, c); got = R ? R.md.slice(0, 12).map(q => q.s + ':' + q.y).join(' ') : 'none'; ok = got === c.want[k] && R.md.every(q => new Set(R.sub(q.s)).size === 12); }
  if (!ok) { bad++; console.error('FAIL', i, k, got, 'expected', c.want[k]); }
}
for (const k in DX.STAR) { const T = DX.STAR[k], sum = T.L.reduce((a, x) => a + x[1], 0); if (sum !== T.n) { bad++; console.error('FAIL', k, 'years add to', sum); } }
for (const c of JSON.parse(fs.readFileSync(path.join(__dirname, 'dashas.json'), 'utf8'))) {
  const a = DR.RUN.ayu(c.P, { ayu: { by: 'sun', y: Object.fromEntries(Object.keys(c.P).map(g => [g, 5])) } }), v = DR.RUN.varshanarayana(c.P, { muntha: 3 }); n += 2;
  if (a.md.length !== 8 || a.md[0].g !== 'sun') { bad++; console.error('FAIL ayu', a.md.map(word).join(' ')); }
  if (v.md.reduce((t, q) => t + q.y, 0) < 1.19 || ![3, 9].includes(v.seed)) { bad++; console.error('FAIL varshanarayana', v.seed); }
}
if (Object.keys(seen).length !== 47) { bad++; console.error('FAIL', 'only', Object.keys(seen).length, 'systems tried'); }
console.log(bad ? bad + ' failed' : `dashas: ${n} sequences in 49 systems agree`); process.exit(bad ? 1 : 0);
