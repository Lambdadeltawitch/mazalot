// ---------- the tables and arithmetic of the newer panels, with nothing of the page in them, so that check/more.js can run them ----------
const XC = (() => {
  const norm = v => ((v % 360) + 360) % 360, m12 = x => ((x % 12) + 12) % 12, sep = (a, b) => { const d = norm(a - b); return Math.min(d, 360 - d); };
  const G7 = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn'], CHALD = ['saturn', 'jupiter', 'mars', 'sun', 'venus', 'mercury', 'moon'];
  const LORD = ['mars', 'venus', 'mercury', 'moon', 'sun', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'saturn', 'jupiter'];
  // ----- one degree at a time -----
  const twelfth = l => norm(Math.floor(norm(l) / 30) * 30 + (norm(l) % 30) * 12);
  const monoLord = l => CHALD[(CHALD.indexOf(LORD[Math.floor(norm(l) / 30)]) + Math.floor(norm(l) % 30)) % 7];
  // ----- Balbillus: [least years, degree of exaltation]; a planet loses years in the measure that it stands away from its exaltation -----
  const BALB = { sun: [19, 19], moon: [25, 33], mercury: [20, 165], venus: [8, 357], mars: [15, 298], jupiter: [12, 105], saturn: [30, 201] };
  function balbillus(P, first, full, YEAR) { // ages in years: [{ g, from, to, sub: [{ g, from, to }] }]
    const order = G7.slice().sort((a, b) => norm(P[a] - P[first]) - norm(P[b] - P[first])); let t = 0;
    return order.map((g, i) => { const [y, e] = BALB[g], n = full ? y : y * (1 - sep(P[g], e) / YEAR), from = t; t += n; let u = from; return { g, from, to: t, sub: order.slice(i).concat(order.slice(0, i)).map(s => { const a = u; u += n * BALB[s][0] / 129; return { g: s, from: a, to: u }; }) }; });
  }
  const TRIP = [['sun', 'jupiter', 'saturn'], ['venus', 'moon', 'mars'], ['saturn', 'mercury', 'jupiter'], ['venus', 'mars', 'moon']]; // fire, earth, air, water: by day, by night, sharing
  const tripLords = (sign, day) => { const [a, b, c] = TRIP[sign % 4]; return day ? [a, b, c] : [b, a, c]; };
  // ----- Jyotish -----
  const bhrigu = (rahu, moon) => norm(rahu + norm(moon - rahu) / 2);
  const KAK = ['saturn', 'jupiter', 'mars', 'sun', 'venus', 'mercury', 'moon', 'lagna'];
  const badhaka = lag => ({ house: [11, 9, 7][lag % 3], sign: m12(lag + [10, 8, 6][lag % 3]) });
  const PUSH = [[6, 8], [2, 4], [5, 7], [0, 2]], PUSH_DEG = [21, 14, 24, 7]; // by element: the ninths, counted from 0, and the single degree
  const pushkara = l => { const s = Math.floor(norm(l) / 30), d = norm(l) % 30; return { ninth: PUSH[s % 4].includes(Math.floor(d * 0.3)), degree: Math.floor(d) === PUSH_DEG[s % 4] - 1 }; };
  return { twelfth, monoLord, balbillus, BALB, TRIP, tripLords, bhrigu, KAK, badhaka, pushkara, G7, CHALD, sep, norm, m12 };
})();
