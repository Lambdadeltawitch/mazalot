// ---------- Functional natures for the lagna (Laghu Parashari), and the ages at which grahas mature ----------
function lpNature(id) {
  const o = v5Owns(id), has = l => o.some(h => l.includes(h)), good = jyIsBenefic(id, NAT, natElong()), hl = o.map(ord).join(' and ');
  if (has([5, 9]) && has([4, 7, 10])) return [o, 'yogakaraka', 'm', `rules a kendra and a trikona at once (${hl})`];
  if (o.includes(1)) return [o, 'good', 'm', 'rules the lagna, which outweighs its other house'];
  if (has([5, 9])) return has([3, 6, 8, 11]) ? [o, 'mixed', 's', `rules a trikona, but also the ${o.filter(h => [3, 6, 8, 11].includes(h)).map(ord).join(' and ')}`] : [o, 'good', 'm', `rules a trikona (${ord(o.find(h => h === 5 || h === 9))})`];
  if (has([3, 6, 11])) return [o, 'harmful', 'vs', `rules the ${o.filter(h => [3, 6, 11].includes(h)).map(ord).join(' and ')} and no trikona`];
  if (o.includes(8)) return ['sun', 'moon'].includes(id) ? [o, 'neutral', '', 'rules the 8th, but the Sun and Moon carry no fault for it'] : [o, 'harmful', 'vs', 'rules the 8th without the lagna'];
  if (has([4, 7, 10])) return good ? [o, 'neutral', '', 'a benefic ruling a kendra holds back its good'] : [o, 'neutral', '', 'a malefic ruling a kendra holds back its harm'];
  return [o, 'neutral', '', `rules only the ${hl}: it acts like the grahas it stands with`];
}
const MATURE = { jupiter: 16, sun: 22, moon: 24, venus: 25, mars: 28, mercury: 32, saturn: 36, node_true: 42, snode_true: 48 };
function naturesPane() {
  if (tu()) return jyNeedTime('Natures and ages');
  const y0 = +CUR.date.slice(0, 4), md = CUR.date.slice(5), t = new Date(), today = t.toISOString().slice(0, 10);
  let h = `<p class="lead">A graha can be kind by nature and still work against a chart, because of the houses it rules. This gives each one's nature for ${SIGNS[v5Lag()]} rising, with the rule that decides it.</p>`;
  h += table(['Graha', 'Rules', 'By nature', 'For this lagna', 'Why'], GRAHA.map(id => { const [o, n, k, why] = lpNature(id); return tr([`<strong>${esc(nm(id))}</strong>`, o.map(ord).join(', '), jyIsBenefic(id, NAT, natElong()) ? 'benefic' : 'malefic', tag(n, k), esc(why)]); }));
  h += `<p class="small">Rahu and Ketu rule no house in this scheme. They give the results of the house they stand in and of the grahas with them.</p>`;
  h += GUESS_S('natures', 'Lagna lord first, then trikona lords, then lords of the 3rd, 6th and 11th, then the 8th, then kendra lords. "Mixed" is this page\'s word for a trikona lord that also rules the 3rd, 6th, 8th or 11th; authors settle those cases one lagna at a time.');
  h += `<h4>Ages of maturity</h4><p>Each graha is said to give its results more fully from a certain year of life.</p>` + table(['Graha', 'Age', 'Reached', ''], Object.entries(MATURE).sort((a, b) => a[1] - b[1]).map(([id, a]) => { const past = `${y0 + a}-${md}` <= today; return tr([esc(nm(id)), a, y0 + a, past ? tag('reached', 'm') : tag('to come', '')]); }));
  h += GUESS_S('ages', 'Lists differ: some give the Sun 21, and some give both nodes 48. The list used is Jupiter 16, Sun 22, Moon 24, Venus 25, Mars 28, Mercury 32, Saturn 36, Rahu 42, Ketu 48. It is not part of Laghu Parashari.');
  return box('Natures and ages', h);
}
JY_SUBS.push(['natures', 'Natures & ages']); JY_EXTRA.natures = naturesPane;
