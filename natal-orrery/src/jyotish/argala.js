// ---------- Argala and Virodhargala: which places step in for a house or graha, and which hold them back ----------
const ARG_PAIRS = [[2, 12, ''], [4, 10, ''], [11, 3, ''], [5, 9, 'secondary']];
function argalaFor(sign, back) { // back: count the other way round the zodiac, as many do from the nodes
  const el = natElong(), at = h => E.norm((back ? sign - (h - 1) : sign + h - 1) * 30) / 30;
  const occ = h => JY_PL.filter(id => v5Sgn(id) === at(h)).map(id => ({ id, good: !id.includes('node') && jyIsBenefic(id, NAT, el) }));
  const pairs = ARG_PAIRS.map(([a, b, kind]) => { const by = occ(a), vs = occ(b); return { a, b, kind, sa: at(a), sb: at(b), by, vs, st: !by.length ? 'none' : !vs.length ? 'clear' : by.length > vs.length ? 'holds' : by.length < vs.length ? 'blocked' : 'even' }; });
  return { pairs, third: occ(3).filter(x => !x.good), thirdSign: at(3) };
}
const ARG_ST = { none: ['no argala', ''], clear: ['unblocked', 'm'], holds: ['outnumbers the block', 'm'], even: ['evenly matched', 's'], blocked: ['blocked', 'vs'] };
function argalaPane() {
  if (tu()) return jyNeedTime('Argala');
  const refs = [...Array(12)].map((_, i) => ['h' + (i + 1), 'H' + (i + 1)]).concat(JY_PL.map(id => [id, esc(nm(id).replace(/ \(.*\)/, ''))]));
  const ref = refs.some(r => r[0] === V5.argRef) ? V5.argRef : 'h1', isH = /^h\d+$/.test(ref), sign = isH ? (v5Lag() + +ref.slice(1) - 1) % 12 : v5Sgn(ref);
  const node = !isH && ref.includes('node'), back = node && V5.argBack, R = argalaFor(sign, back), who = l => l.map(x => `${esc(nm(x.id))}${lensTag(x.id)} <span class="tiny muted">(${x.good ? 'benefic' : 'malefic'})</span>`).join(', ') || '<span class="muted">empty</span>';
  let h = `<p class="lead">Argala means a bolt. Grahas in the 2nd, 4th and 11th from a place step into its affairs, and those in the 5th do so more lightly. Grahas in the 12th, 10th, 3rd and 9th can hold each of them back.</p>`;
  h += v5Chips('argRef', refs.slice(0, 12), 'House') + v5Chips('argRef', refs.slice(12), 'Graha');
  if (node) h += v5Chips('argBack', [[true, 'Backwards'], [false, 'Forwards']], 'Count from the node');
  h += `<p>Counted from <strong>${isH ? `the ${ord(+ref.slice(1))} house` : esc(nm(ref))}</strong>${isH ? '' : lensTag(ref)} in ${SIGNS[sign]}${back ? ', backwards' : ''}.</p>`;
  h += table(['Steps in from', 'Grahas', 'Held back from', 'Grahas', 'Result'], R.pairs.map(p => tr([`${ord(p.a)}, ${SIGNS[p.sa]}${p.kind ? ` <span class="tiny">(${p.kind})</span>` : ''}`, who(p.by), `${ord(p.b)}, ${SIGNS[p.sb]}`, who(p.vs), tag(...ARG_ST[p.st])])));
  h += `<p class="small"><b>Malefics in the 3rd:</b> ${R.third.length > 1 ? `${R.third.map(x => esc(nm(x.id))).join(' and ')} stand in ${SIGNS[R.thirdSign]}. ${R.third.length > 2 ? 'More than two malefics there make an argala of their own, which nothing blocks.' : 'Two are here; the rule asks for more than two.'}` : 'the special argala of several malefics in the 3rd is not formed.'}</p>`;
  h += GUESS_S('argala', 'Whole signs, sidereal (Lahiri). A pair is compared by the number of grahas on each side. When the numbers are equal the text decides by strength, which is left to you here: compare them under Shadbala. Empty signs give no argala. The backwards count from Rahu and Ketu can be switched off.');
  return box('Argala and Virodhargala', h);
}
JY_SUBS.push(['argala', 'Argala']); JY_EXTRA.argala = argalaPane;
