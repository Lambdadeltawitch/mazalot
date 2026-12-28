// ---------- the tables and arithmetic of the newer panels, with nothing of the page in them, so that check/more.js can run them ----------
const XC = (() => {
  const norm = v => ((v % 360) + 360) % 360, sep = (a, b) => { const d = norm(a - b); return Math.min(d, 360 - d); };
  const G7 = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn'];
  // ----- Balbillus: [least years, degree of exaltation]; a planet loses years in the measure that it stands away from its exaltation -----
  const BALB = { sun: [19, 19], moon: [25, 33], mercury: [20, 165], venus: [8, 357], mars: [15, 298], jupiter: [12, 105], saturn: [30, 201] };
  function balbillus(P, first, full, YEAR) { // ages in years: [{ g, from, to, sub: [{ g, from, to }] }]
    const order = G7.slice().sort((a, b) => norm(P[a] - P[first]) - norm(P[b] - P[first])); let t = 0;
    return order.map((g, i) => { const [y, e] = BALB[g], n = full ? y : y * (1 - sep(P[g], e) / YEAR), from = t; t += n; let u = from; return { g, from, to: t, sub: order.slice(i).concat(order.slice(0, i)).map(s => { const a = u; u += n * BALB[s][0] / 129; return { g: s, from: a, to: u }; }) }; });
  }
  // ----- Jyotish -----
  const KAK = ['saturn', 'jupiter', 'mars', 'sun', 'venus', 'mercury', 'moon', 'lagna'];
  return { balbillus, BALB, KAK, G7, sep, norm };
})();
