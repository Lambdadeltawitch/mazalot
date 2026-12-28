// ---------- more Jyotish: kakshya, the weeks in which Saturn or Jupiter gives ----------
const mjSet = (k, label, fn) => { JY_SUBS.push([k, label]); JY_EXTRA[k] = fn; };
const mjLon = (id, t) => E.norm(id === 'node_true' ? E.trueNode(E.time(new Date(t))) - E.lahiri(E.time(new Date(t))) : mcLon(id, t) - E.lahiri(E.time(new Date(t))));
mjSet('kakshya', 'Kakshya', () => {
  if (tu()) return jyNeedTime('Kakshya');
  const g = V5.kakG === 'jupiter' ? 'jupiter' : 'saturn', tz = tzOf(), from = +listDate(), to = from + 400 * 864e5, bav = ashtakavarga().bav[g];
  const gives = (z, k) => { const c = XC.KAK[k], s = c === 'lagna' ? v5Lag() : v5Sgn(c); return AV_TABLE[g][AV_CONTRIB.indexOf(c)].includes((z - s + 12) % 12 + 1); };
  const J = jyMemo('kakshya', [g, from, S.ay].join(), () => { const f = t => mjLon(g, t), tr0 = WC.track(f, from - 240 * 864e5, to, 4 * 864e5), X = WC.crossings(f, tr0, [...Array(96)].map((_, i) => ({ lon: i * 3.75, i }))); return X.map((q, i) => ({ t: q.t, i: q.up ? q.T.i : (q.T.i + 95) % 96, end: X[i + 1] ? X[i + 1].t : null })).filter(q => q.end == null || q.end > from); });
  let h = `<p class="lead">Ashtakavarga says how many points a planet has in a sign. Kakshya says when it hands them out: each sign is cut into eight parts of 3°45′, one for each giver, and a part gives if its owner put a point there.</p>` + v5Chips('kakG', [['saturn', 'Saturn'], ['jupiter', 'Jupiter']], 'Follow', g);
  h += table(['From', 'Sign and part', 'Owner of the part, and if it gives'], J.map((q, i) => { const z = Math.floor(q.i / 8), k = q.i % 8, c = XC.KAK[k]; return tr([`${fdate(new Date(q.t), tz)}${q.t > from ? `<br>${dayBtn(q.t, tz)}` : ''}`, `${SIGNS[z]}, part ${k + 1}<br><span class="tiny">${bav[z]} of 8 points in the sign</span>`, `${c === 'lagna' ? '<strong>The lagna</strong>' : grahaCell(c)}<br>${gives(z, k) ? tag('gives', 'm') : tag('empty', '')}`], q.t <= +S.date && (q.end == null || q.end > +S.date) ? 'class="cur"' : ''); }));
  h += GUESS_S('kakshya', 'The owners go in the order Saturn, Jupiter, Mars, Sun, Venus, Mercury, Moon, lagna, from the start of every sign. The points are those of the Ashtakavarga panel, unreduced. A planet going backward meets a part again.');
  return box('Kakshya: which weeks give', h);
});
JY_GROUPS[4][1].push('kakshya');
