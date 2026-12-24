// ---------- Ishta and Kashta phala, Vimshopaka bala and Vaisheshikamsha ----------
const VMS = { 6: { 1: 6, 2: 2, 3: 4, 9: 5, 12: 2, 30: 1 }, 7: { 1: 5, 2: 2, 3: 3, 7: 2.5, 9: 4.5, 12: 2, 30: 1 }, 10: { 1: 3, 2: 1.5, 3: 1.5, 7: 1.5, 9: 1.5, 10: 1.5, 12: 1.5, 16: 1.5, 30: 1.5, 60: 5 }, 16: { 1: 3.5, 2: 1, 3: 1, 4: .5, 7: .5, 9: 3, 10: .5, 12: .5, 16: 2, 20: .5, 24: .5, 27: .5, 30: 1, 40: .5, 45: .5, 60: 4 } };
const VSH = ['', '', 'Parijata', 'Uttama', 'Gopura', 'Simhasana', 'Paravata', 'Devaloka', 'Brahmaloka', 'Shakravahana', 'Shridhama'];
function vimshopaka(g) {
  const s1 = v5Sgn(g), P = { 2: 18, 1: 15, 0: 10, '-1': 7, '-2': 5 };
  const tmp = b => [2, 3, 4, 10, 11, 12].includes((v5Sgn(b) - s1 + 12) % 12 + 1) ? 1 : -1;
  const pts = n => { const s = E.varga(NAT[g].sid, n).sign, l = RULER[s]; return l === g || EXALT[g] === s ? 20 : P[(SB_NAT[g][l] || 0) + tmp(l)]; };
  const out = {}; for (const k in VMS) out[k] = Object.entries(VMS[k]).reduce((t, [n, w]) => t + pts(+n) * w / 20, 0);
  out.own = Object.keys(VMS[10]).map(Number).filter(n => pts(n) === 20);
  return out;
}
function phalaHTML(O) {
  const c = g => g === 'sun' ? sbFold(NAT.sun.trop + 90) / 3 : g === 'moon' ? sbFold(natElong()) / 3 : O[g].cheshta, f = v => v.toFixed(1);
  const R = SB_G.map(g => { const u = O[g].uchcha, k = c(g); return { g, u, k, i: Math.sqrt(u * k), x: Math.sqrt((60 - u) * (60 - k)) }; });
  return `<p>Ishta phala is how much of what is wished for a graha gives, and kashta phala how much of what is not. Each runs from 0 to 60. They come from only two strengths, exaltation and motion.</p>` + table(['Graha', 'Uchcha', 'Cheshta', 'Ishta', 'Kashta', ''], R.map(r => tr([`<strong>${esc(nm(r.g))}</strong>`, f(r.u), f(r.k), f(r.i), f(r.x), r.i > r.x ? tag('gives more', 'm') : tag('withholds more', 's')]))) + '<p class="tiny">Ishta = √(uchcha × cheshta); kashta = √((60 − uchcha) × (60 − cheshta)). For the Sun, cheshta is taken from its tropical longitude plus 90°; for the Moon, from its distance from the Sun.</p>';
}
function vimsHTML() {
  const f = v => v.toFixed(1), R = SB_G.map(g => ({ g, ...vimshopaka(g) }));
  return `<p>Vimshopaka scores a graha out of 20 by the sign lords it meets across the vargas. The four columns are four schemes, each with its own set of vargas.</p>` + table(['Graha', '6 vargas', '7 vargas', '10 vargas', '16 vargas', 'Own or exalted (of 10)', 'Vaisheshikamsha'], R.map(r => tr([`<strong>${esc(nm(r.g))}</strong>`, f(r[6]), f(r[7]), f(r[10]), f(r[16]), r.own.map(n => 'D' + n).join(', ') || '—', VSH[r.own.length] || '—']))) + '<p class="tiny">In each varga: own or exaltation sign 20, great friend 18, friend 15, neutral 10, enemy 7, great enemy 5, times the varga\'s weight. Friendship is the compound kind, with the temporary part taken from the birth chart. The 10- and 16-varga schemes lean on D60, which moves on every half degree. The Moon crosses that in about an hour.</p>';
}
const moonRuleChips = () => v5Chips('moonRule', [['half', 'The bright half'], ['ashtami', 'The 8th of the bright half to the 8th of the dark']], 'The Moon counts as benefic in');
