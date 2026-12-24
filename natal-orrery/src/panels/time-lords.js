// ---------- time lords side by side: every period system on one timeline ----------
const TL_SYS = [['vim', 'Vimshottari'], ['vimad', 'its sub-periods'], ['yog', 'Yogini'], ['chara', 'Chara dasha'], ['fir', 'Firdaria'], ['firs', 'its sub-periods'], ['prof', 'Profections'], ['zr', 'Zodiacal Releasing'], ['zr2', 'its sub-periods']];
const TL_COL = { vim: 'var(--gold)', vimad: 'var(--gold)', yog: 'var(--violet)', chara: 'var(--teal)', fir: 'var(--rose)', firs: 'var(--rose)', prof: 'var(--blue)', zr: 'var(--teal)', zr2: 'var(--teal)' };
const lordId = n => { const s = String(n || ''); return s === 'North Node' || s === 'Rahu' ? 'node_true' : s === 'South Node' || s === 'Ketu' ? 'snode_true' : s.toLowerCase(); };
function timeLordRows(from, to) {
  const cut = l => l.filter(p => p.end > from && p.start < to), sg = s => SIGNS[s].slice(0, 3), R = {};
  R.vim = cut(DASHA).map(p => ({ ...p, t: p.lord, id: lordId(p.lord) })); R.vimad = cut(DASHA.flatMap(m => m.antar)).map(p => ({ ...p, t: p.lord, id: lordId(p.lord) }));
  R.yog = cut(YOGINI).map(p => ({ start: p.start, end: p.end, t: p.name, id: lordId(p.ruler) }));
  if (tu()) return R;
  R.chara = cut(charaDasha().mds).map(p => ({ start: p.start, end: p.end, t: SIGNS[p.sign], id: RULER[p.sign] }));
  R.fir = cut(FIRDARIA).map(p => ({ ...p, t: p.lord, id: lordId(p.lord) })); R.firs = cut(FIRDARIA.flatMap(m => m.subs)).map(p => ({ ...p, t: p.lord, id: lordId(p.lord) }));
  R.prof = []; for (let a = Math.max(0, Math.floor((from - BIRTH.date) / (E.YEAR * 864e5))); ; a++) { const s = new Date(+BIRTH.date + a * E.YEAR * 864e5); if (s >= to) break; const x = (Math.floor(NAT.asc.trop / 30) + a) % 12; R.prof.push({ start: s, end: new Date(+s + E.YEAR * 864e5), t: `H${a % 12 + 1} ${sg(x)}`, id: RULER[x] }); }
  const lot = NAT[TM.zrLot === 'fortune' ? 'lot_fortune' : 'lot_spirit'];
  if (lot) { const { L1, Y } = zrPeriods(Math.floor(E.norm(lot.trop) / 30), BIRTH.date), f = Math.floor(E.norm(NAT.lot_fortune.trop) / 30), pk = s => [0, 3, 6, 9].includes((s - f + 12) % 12), w = p => ({ start: p.start, end: p.end, t: SIGNS[p.sign], id: RULER[p.sign], peak: pk(p.sign), lb: p.lb }); const l1 = cut(L1); R.zr = l1.map(w); R.zr2 = cut(l1.flatMap(p => zrSub(p, Y, 2))).map(w); }
  return R;
}
function currentLords() { const R = timeLordRows(new Date(+S.date - 1), new Date(+S.date + 1)), o = {}; for (const k in R) R[k].forEach(p => { if (S.date >= p.start && S.date < p.end) (o[p.id] = o[p.id] || []).push(k); }); return o; }
function timeLordsBox() {
  const yr = 365.2425 * 864e5, from = new Date(Math.max(+BIRTH.date, +S.date - 4 * yr)), to = new Date(+from + 14 * yr), R = timeLordRows(from, to), keys = TL_SYS.filter(([k]) => R[k] && R[k].length), W = 720, x0 = 128, H = 24, top = 22, X = t => x0 + (Math.min(Math.max(t, from), to) - from) / (to - from) * (W - x0 - 4);
  let s = `<svg viewBox="0 0 ${W} ${top + keys.length * H + 6}" class="jysvg" style="max-width:none;width:100%;min-width:640px" role="img" aria-label="Time lords from ${from.getFullYear()} to ${to.getFullYear()}">`;
  for (let y = from.getUTCFullYear() + 1; y <= to.getUTCFullYear(); y++) { const x = X(new Date(Date.UTC(y, 0, 1))); s += `<line x1="${x}" y1="${top - 4}" x2="${x}" y2="${top + keys.length * H}" stroke="var(--line2)" stroke-width=".6"/><text x="${x + 2}" y="12" font-size="9" font-family="var(--mono)" fill="var(--muted)">${y}</text>`; }
  keys.forEach(([k, lab], i) => { const y = top + i * H; s += `<text x="${/^its/.test(lab) ? 12 : 0}" y="${y + 14}" font-size="${/^its/.test(lab) ? 9.5 : 11}" fill="var(--${/^its/.test(lab) ? 'muted' : 'text'})">${lab}</text>`;
    R[k].forEach((p, j) => { const a = X(p.start), b = X(p.end), w = b - a, cur = S.date >= p.start && S.date < p.end, n = Math.floor((w - 6) / 6.1); s += `<g><title>${esc(`${lab === TL_SYS.find(q => q[0] === k)[1] && /^its/.test(lab) ? 'Sub-period' : lab}: ${p.t}${p.id ? ', ' + nm(p.id) : ''}, ${iso(p.start)} to ${iso(p.end)}${p.peak ? ', a peak period' : ''}${p.lb ? ', loosing of the bond' : ''}`)}</title><rect x="${a.toFixed(1)}" y="${y}" width="${Math.max(.8, w - 1).toFixed(1)}" height="${H - 5}" rx="2" fill="color-mix(in srgb, ${TL_COL[k]} ${cur ? 42 : p.peak ? 24 : j % 2 ? 9 : 15}%, transparent)" stroke="${p.lb ? 'var(--rose)' : cur ? TL_COL[k] : 'none'}"/>${n > 2 ? `<text x="${(a + 3).toFixed(1)}" y="${y + 13}" font-size="9.5" fill="var(--text)" pointer-events="none">${esc(p.t.length > n ? p.t.slice(0, n) : p.t)}</text>` : ''}</g>`; }); });
  const nx = X(S.date); s += `<line x1="${nx}" y1="${top - 6}" x2="${nx}" y2="${top + keys.length * H}" stroke="var(--text)" stroke-width="1.4"/></svg>`;
  const next = keys.flatMap(([k, lab], i) => R[k].filter(p => p.start > S.date).slice(0, 2).map(p => ({ k, lab: /^its/.test(lab) ? keys[i - 1][1] + ', sub-period' : lab, p }))).sort((a, b) => a.p.start - b.p.start).slice(0, 8), cl = currentLords(), top3 = Object.entries(cl).map(([id, l]) => [id, l.length]).sort((a, b) => b[1] - a[1]);
  let h = `<p class="lead">Every period system on one line, so you can see where they turn together. ${top3.length && top3[0][1] > 1 ? `Now <strong>${esc(nm(top3[0][0]))}</strong>${lensTag(top3[0][0])} rules in ${top3[0][1]} of these ${keys.length} rows.` : ''}</p>` + `<div class="tw">${s}</div>` + `<div class="subnav"><button type="button" class="chip ${V5.tlHalo ? 'on' : ''}" data-v5="tlHalo:${V5.tlHalo ? 0 : 1}" aria-pressed="${!!V5.tlHalo}">Ring the current lords on the wheel</button></div>`;
  h += `<h4>Next changes</h4>` + table(['Date', 'System', 'Begins', 'Days away'], next.map(x => tr([fdate(x.p.start), x.lab, `${esc(x.p.t)}${x.p.id && !x.p.t.includes(nm(x.p.id)) && nm(x.p.id) !== x.p.t ? ` <span class="tiny">(${esc(nm(x.p.id))})</span>` : ''}${lensTag(x.p.id)}${x.p.peak ? ' ' + tag('peak', 's') : ''}${x.p.lb ? ' ' + tag('loosing of the bond', 'vs') : ''}`, Math.ceil((x.p.start - S.date) / 864e5)])));
  h += '<p class="tiny">The upright line is the date in the controls. Sign periods are given to the sign\'s classical ruler. In Zodiacal Releasing a deeper colour marks a peak period, an angle from Fortune\'s sign, and a rose outline the loosing of the bond. It follows the lot chosen in its own box.</p>';
  return box('Time lords on one line', h);
}
// the current lords ringed on the natal wheels: one dashed ring for each system, up to three
function lordRings(L, q, X, Y, r) {
  if (!V5.tlHalo || !['tropical', 'sidereal', 'transits', 'progressed', 'solararc'].includes(L.name)) return '';
  const c = L._tl || (L._tl = currentLords()), l = c[q.p.id]; if (!l) return '';
  return `<g pointer-events="none"><title>${esc(`${nm(q.p.id)} rules now in: ${l.map(k => TL_SYS.find(x => x[0] === k)[1]).join(', ')}`)}</title>${l.slice(0, 3).map((k, i) => `<circle cx="${f1(X(q.a, r))}" cy="${f1(Y(q.a, r))}" r="${15 + i * 3}" fill="none" stroke="${TL_COL[k]}" stroke-width="1.5" stroke-dasharray="3 2.4"/>`).join('')}</g>`;
}
// ---------- the running dasha: what ends next, and the whole tree of periods ----------
function dashaNowHTML(md, ad, pd, now) {
  if (!md || !ad) return '';
  const bar = (p, c) => `<svg viewBox="0 0 100 4" preserveAspectRatio="none" style="display:block;width:100%;height:5px;margin:6px 0 2px" aria-hidden="true"><rect width="100" height="4" fill="var(--line2)"/><rect width="${pctSpan(now, p.start, p.end).toFixed(1)}" height="4" fill="${c}"/></svg>`, left = p => { const d = Math.ceil((p.end - now) / 864e5); return d > 730 ? `${(d / 365.25).toFixed(1)} years` : `${d} days`; }, i = md.antar.indexOf(ad), nx = md.antar[i + 1], nm2 = DASHA[DASHA.indexOf(md) + 1];
  const card = (p, lab, c) => `<div><b>${lab}</b><span><strong>${p.lord}</strong>${lensTag(lordId(p.lord))}, ends ${fdate(p.end)}<br><span class="tiny">${left(p)} left</span>${bar(p, c)}</span></div>`;
  let h = `<p><strong>Next change:</strong> ${md.lord}–${ad.lord} ends on ${fdate(ad.end)}, in ${left(ad)}. Then comes ${nx ? `${md.lord}–${nx.lord}` : nm2 ? `a new main period, ${nm2.lord}–${nm2.antar[0].lord}` : 'the end of the cycle'}.</p><div class="kv">${card(md, 'Main period', LORD_COLOR[md.lord])}${card(ad, 'Sub-period', LORD_COLOR[ad.lord])}${pd ? card(pd, 'Third level', LORD_COLOR[pd.lord]) : ''}</div>`;
  const row = p => { const cur = now >= p.start && now < p.end; return `${p.lord} <span class="tiny muted">${iso(p.start)} to ${iso(p.end)}</span>${cur ? ' ' + tag('now', 'm') : ''}`; };
  h += `<details><summary class="small">All the periods, as a tree</summary>${DASHA.map(m => `<details style="margin-left:12px" ${m === md ? 'open' : ''}><summary class="small">${row(m)}</summary>${m.antar.map(a => a.praty ? `<details style="margin-left:16px" ${a === ad ? 'open' : ''}><summary class="small">${row(a)}</summary>${a.praty.map(q => `<div class="small" style="margin-left:26px">${row(q)}</div>`).join('')}</details>` : `<div class="small" style="margin-left:26px">${row(a)}</div>`).join('')}</details>`).join('')}</details>`;
  return h + dashaLordCard(md.lord, ad.lord);
}
function dashaLordCard(a, b) {
  const ids = [...new Set([a, b].map(lordId))], all = coVargas(), vs = [1, 9, 10, 60].filter(n => all.includes(n)), k7 = tu() ? [] : charaKarakas(+V5.karakas), O = tu() ? null : shadbala().out;
  const row = n => tr([`D${n}`, ...ids.map(id => `${SIGNS[coSign(id, n)]}${tu() ? '' : `, house ${(coSign(id, n) - coSign('asc', n) + 12) % 12 + 1}`}`)]);
  return `<h4>The lords in this chart</h4>` + table(['', ...ids.map(id => esc(nm(id)) + lensTag(id))], vs.map(row).concat(all.includes(60) ? [tr(['Name in D60', ...ids.map(id => esc(fmtDeity(E.varga(NAT[id].sid, 60).deity, 60)))])] : [], [tr(['Rules', ...ids.map(id => tu() ? '—' : v5Owns(id).map(ord).join(' and ') || 'no house')]), tr(['Strength', ...ids.map(id => O && O[id] ? `${O[id].ratio.toFixed(2)} of the required ${O[id].ratio >= 1 ? tag('strong', 'm') : tag('weak', 'vs')}` : '—')]), tr([`Karaka, of ${V5.karakas === '8' ? 'eight' : 'seven'}`, ...ids.map(id => { const x = k7.find(q => q.id === id); return x ? x.k[0] : '—'; })])])) + `<details><summary class="small">In every divisional chart</summary>${table(['', ...ids.map(id => esc(nm(id)) + lensTag(id))], all.map(row))}</details>`;
}
