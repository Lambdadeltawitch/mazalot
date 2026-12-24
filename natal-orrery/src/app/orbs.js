// ---------- orbs: which natal aspects are drawn, and how wide each may be ----------
const ASP_MAJOR = ['Conjunction', 'Sextile', 'Square', 'Trine', 'Opposition'];
const ASP_MINOR = [['Semisextile', 30, '⚺'], ['Semisquare', 45, '∠'], ['Quintile', 72, 'Q'], ['Sesquiquadrate', 135, '⚼'], ['Biquintile', 144, 'bQ'], ['Quincunx', 150, '⚻']];
const ASP_ALL = E.ASPECTS.map(a => [...a]).concat(ASP_MINOR);
const ORB0 = Object.fromEntries(ASP_ALL.map(([n]) => [n, ASP_MAJOR.includes(n) ? { on: true, orb: 6 } : { on: false, orb: 2 }]));
let ORBS = (() => { const v = store.get('orbs', {}), o = { lum: v && v.lum >= 0 && v.lum <= 5 ? +v.lum : 2 }; for (const n in ORB0) { const x = v && v[n]; o[n] = x && x.orb >= 0.5 && x.orb <= 12 ? { on: !!x.on, orb: +x.orb } : { ...ORB0[n] }; } return o; })();
const orbOf = n => ORBS[n];
// the closest aspect within its own orb; the Sun and Moon add to the orb of the five major ones
function natalAspect(a, b, lum) {
  const s = E.sep(a, b); let best = null;
  for (const [n, ang, g] of ASP_ALL) { const o = ORBS[n]; if (!o.on) continue; const d = Math.abs(s - ang), w = o.orb + (lum && ASP_MAJOR.includes(n) ? ORBS.lum : 0); if (d <= w && (!best || d < best.orb)) best = { type: n, glyph: g, exact: ang, orb: d }; }
  return best;
}
const orbsChanged = () => ASP_ALL.some(([n]) => ORBS[n].on !== ORB0[n].on || ORBS[n].orb !== ORB0[n].orb) || ORBS.lum !== 2;
function orbBox() {
  const btn = (k, lab, aria) => `<button type="button" class="chip" data-orb="${k}" aria-label="${aria}">${lab}</button>`;
  const rows = ASP_ALL.map(([n, ang, g]) => { const o = ORBS[n]; return tr([`<span class="g">${g}</span> ${n} <span class="tiny muted">${ang}°</span>`, `<button type="button" class="chip ${o.on ? 'on' : ''}" data-orb="${n}:t" aria-pressed="${o.on}" aria-label="Show ${n.toLowerCase()} aspects">${o.on ? 'Shown' : 'Hidden'}</button>`, `${btn(n + ':-', '−', `Narrow the ${n.toLowerCase()} orb`)} <span class="mono">${o.orb.toFixed(1)}°</span> ${btn(n + ':+', '+', `Widen the ${n.toLowerCase()} orb`)}`]); });
  return box('Orbs', `<p class="small">How far from exact a natal aspect may be and still count. The wheel, the aspect list and both trees follow this.</p>` + table(['Aspect', '', 'Orb'], rows) + `<p>Extra for the Sun and Moon, major aspects only: ${btn('lum:-', '−', 'Less extra orb for the Sun and Moon')} <span class="mono">${ORBS.lum.toFixed(1)}°</span> ${btn('lum:+', '+', 'More extra orb for the Sun and Moon')} ${orbsChanged() ? btn('reset', 'Back to the usual orbs', 'Back to the usual orbs') : ''}</p>` + '<p class="tiny">Transits, returns, the draconic crossings and synastry keep their own narrower orbs. Vedic aspects go by sign and use none.</p>');
}
document.addEventListener('click', ev => {
  const t = ev.target.closest && ev.target.closest('[data-orb]'); if (!t) return;
  const [n, a] = t.dataset.orb.split(':'), step = v => Math.round(v * 10) / 10;
  if (n === 'reset') { ORBS = { lum: 2 }; for (const k in ORB0) ORBS[k] = { ...ORB0[k] }; }
  else if (n === 'lum') ORBS.lum = Math.min(5, Math.max(0, step(ORBS.lum + (a === '+' ? .5 : -.5))));
  else if (a === 't') ORBS[n].on = !ORBS[n].on; else ORBS[n].orb = Math.min(12, Math.max(.5, step(ORBS[n].orb + (a === '+' ? .5 : -.5))));
  store.set('orbs', ORBS); recomputeRectified(); REFOCUS = KEEP = `[data-orb="${n === 'reset' ? 'lum:+' : t.dataset.orb}"]`; render();
});
