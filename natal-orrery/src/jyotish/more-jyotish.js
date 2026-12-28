// ---------- more Jyotish: the Bhrigu Bindu, kakshyas, badhaka, pushkara, the joined planets of the nadis, and the old verses on where a soul goes ----------
const mjSet = (k, label, fn) => { JY_SUBS.push([k, label]); JY_EXTRA[k] = fn; };
const mjLon = (id, t) => E.norm(id === 'node_true' ? E.trueNode(E.time(new Date(t))) - E.lahiri(E.time(new Date(t))) : mcLon(id, t) - E.lahiri(E.time(new Date(t))));
const mjHouse = sid => (signOfSid(sid) - v5Lag() + 12) % 12 + 1, mjNames = L => L.map(id => grahaCell(id)).join(', ');
mjSet('bhrigu', 'Bhrigu Bindu', () => {
  const x = XC.bhrigu(NAT.node_true.sid, NAT.moon.sid), y = E.norm(x + 180), tz = tzOf(), from = +listDate(), to = from + 10 * E.YEAR * 864e5, near = mcPts().filter(id => E.sep(NAT[id].sid, x) <= 6).sort((a, b) => E.sep(NAT[a].sid, x) - E.sep(NAT[b].sid, x));
  const J = jyMemo('bhrigu', [from, S.ay, S.node].join(), () => ['jupiter', 'saturn', 'node_true', 'uranus', 'neptune', 'pluto', 'lilith_mean'].flatMap(id => { const f = t => mjLon(id, t); return WC.crossings(f, WC.track(f, from, to, 8 * 864e5), [{ lon: x, w: 'on it' }, { lon: y, w: 'opposite' }]).map(q => ({ t: q.t, id, w: q.T.w })); }).sort((a, b) => a.t - b.t));
  let h = `<p class="lead">The point halfway between Rahu and the Moon, counted forward from Rahu. It is taken for the place where fate and the mind meet, and is read mostly by what passes over it.</p>`;
  h += `<div class="kv"><div><b>Bhrigu Bindu</b><span>${sidLabel(x)}</span></div>${tu() ? '' : `<div><b>House</b><span>${ord(mjHouse(x))}</span></div>`}<div><b>Within 6° at birth</b><span>${near.map(id => `${wxName(id)} ${dm(E.sep(NAT[id].sid, x))}`).join(', ') || 'nothing'}</span></div></div>`;
  h += `<h4>What passes over it in ten years</h4>` + (J.length ? table(['When', 'Planet', 'Where'], J.map(q => tr([`${fdate(new Date(q.t), tz)}<br>${dayBtn(q.t, tz)}`, `<strong>${wxName(q.id)}</strong>`, q.w]))) : '<p class="muted">Nothing slow passes it.</p>');
  h += GUESS_S('bhrigu', `The other midpoint, ${sidLabel(y)}, lies exactly opposite, and some teachers use that one: a planet that is opposite here is on it for them.${tu() ? ' Without a birth time the Moon can be off by up to 7°, and this point by half of that.' : ''}`);
  return box('Bhrigu Bindu', h);
});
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
mjSet('badhaka', 'Badhaka', () => {
  if (tu()) return jyNeedTime('Badhaka');
  const lag = v5Lag(), B = XC.badhaka(lag), l = RULER[B.sign], occ = JY_PL.filter(id => v5Sgn(id) === B.sign), kind = ['moving', 'fixed', 'dual'][lag % 3];
  let h = `<p class="lead">Every rising sign has one house that stands in its way, called the badhaka. The trouble it brings is the kind with no plain cause, and the tradition answers it with worship and not with effort.</p>`;
  h += `<div class="kv"><div><b>The house</b><span>${ord(B.house)}, ${SIGNS[B.sign]}</span></div><div><b>Its lord</b><span>${grahaCell(l)}, in ${SIGNS[v5Sgn(l)]}, the ${ord(v5H(l))}</span></div><div><b>Holds</b><span>${occ.length ? mjNames(occ) : 'nobody'}</span></div></div>`;
  h += GUESS_S('badhaka', `${SIGNS[lag]} is a ${kind} sign. For a moving rising sign the badhaka is the 11th house, for a fixed one the 9th, for a dual one the 7th.`);
  return box('Badhaka: what stands in the way', h);
});
mjSet('pushkara', 'Pushkara', () => {
  const ids = mcPts().concat('snode_true').filter(id => NAT[id]), R = ids.map(id => ({ id, p: XC.pushkara(NAT[id].sid) })), Y = R.filter(x => x.p.ninth || x.p.degree);
  let h = `<p class="lead">In every sign two of the nine parts, and one single degree, are said to nourish what stands in them. A weak planet there is fed, and a strong one gives freely.</p>`;
  h += Y.length ? table(['Point', 'Navamsha', 'Which part'], Y.map(({ id, p }) => tr([`${GRAHA.includes(id) ? grahaCell(id) : `<strong>${wxName(id)}</strong>`}<br><span class="mono tiny">${posShort(NAT[id].sid)}</span>`, SIGNS[E.varga(NAT[id].sid, 9).sign], [p.ninth && tag('nourishing ninth', 'm'), p.degree && tag('nourishing degree', 's')].filter(Boolean).join(' ')]))) : '<p class="muted">Nothing in this chart stands in one.</p>';
  h += GUESS_S('pushkara', 'The ninths, counted in their sign: the 7th and 9th in fire signs, 3rd and 5th in earth, 6th and 8th in air, 1st and 3rd in water. The degrees: the 21st in fire, 14th in earth, 24th in air, 7th in water; authors differ on these.');
  return box('Pushkara: the nourishing parts', h);
});
mjSet('joined', 'Joined planets', () => {
  const W = { 1: 'in the same sign', 5: 'in trine', 9: 'in trine', 2: 'in the 2nd from it', 12: 'in the 12th from it', 7: 'opposite', 3: 'in the 3rd from it', 11: 'in the 11th from it' }, R = [['jupiter', 'the self, or life itself'], ['venus', 'the self, in a woman\'s chart by the old rule'], ['saturn', 'work']];
  let h = `<p class="lead">The Bhrigu nadis read a chart with no houses at all. One planet stands for the matter, and the story is told by who joins it: first those with it and in trine, then those before and behind, then the one opposite.</p>`;
  h += R.map(([g, w]) => { const L = [1, 5, 9, 2, 12, 7, 3, 11].flatMap(n => JY_PL.filter(id => id !== g && (v5Sgn(id) - v5Sgn(g) + 12) % 12 + 1 === n).map(id => tr([grahaCell(id), W[n]]))); return `<h4>${esc(nm(g))} for ${esc(w)}, in ${SIGNS[v5Sgn(g)]}</h4>` + (L.length ? table(['Joined by', 'How'], L) : '<p class="muted">Alone.</p>'); }).join('');
  h += GUESS_S('joined', 'Whole signs, sidereal, with the true node. The nadi writers differ on how much weight the 3rd and 11th carry. No reading text is given, because the published ones are fixed sentences for fixed pairs.');
  return box('Joined planets, the nadi way', h);
});
const MJ_LOKA = { jupiter: ['Devaloka', 'the world of the gods'], moon: ['Pitriloka', 'the world of the ancestors'], venus: ['Pitriloka', 'the world of the ancestors'], sun: ['Tiryagloka', 'the world of the animals'], mars: ['Tiryagloka', 'the world of the animals'], mercury: ['Naraka', 'the world of pain'], saturn: ['Naraka', 'the world of pain'] };
const MJ_ABODE = { sun: 'Kailasa', moon: 'Kailasa', venus: 'Svarga', mars: 'the Earth again', mercury: 'Vaikuntha', saturn: 'the world of Yama', jupiter: 'Brahmaloka', node_true: 'other islands', snode_true: 'Naraka' };
mjSet('loka', 'Where the soul goes', () => {
  if (S.redact) return box('Where the soul goes', v5Need('This panel is hidden in public mode.'));
  if (tu()) return jyNeedTime('Where the soul goes');
  const O = shadbala().out, best = L => L.slice().sort((a, b) => O[b].total - O[a].total)[0], d3 = sid => RULER[E.varga(sid, 3).sign], lag = NAT.asc.sid, lt = best(['sun', 'moon']), past = d3(NAT[lt].sid);
  const occ = GRAHA.filter(id => [6, 7, 8].includes(v5H(id))), next = occ.length ? best(occ) : best([d3(lag + 150), d3(lag + 210)]), t12 = E.norm(lag + 330), s12 = signOfSid(t12), l12 = RULER[s12], ls = v5Sgn(l12), ben = ['jupiter', 'venus', 'mercury', 'moon'], d9L = RULER[E.varga(NAT[l12].sid, 9).sign], rel = l12 === RULER[ls] ? 2 : SB_NAT[l12][RULER[ls]] || 0, mates = JY_PL.filter(id => id !== l12 && v5Sgn(id) === ls);
  const up = [v5Ex(l12, ls) && 'it is exalted', rel === 2 && 'it is in its own sign', rel === 1 && 'it is in a friend\'s sign', ben.includes(d9L) && `its navamsha belongs to ${nm(d9L)}`, mates.some(id => ben.includes(id)) && `it stands with ${andList(mates.filter(id => ben.includes(id)).map(nm))}`].filter(Boolean), down = [v5Deb(l12, ls) && 'it is debilitated', rel === -1 && 'it is in an enemy\'s sign', !ben.includes(d9L) && `its navamsha belongs to ${nm(d9L)}`].filter(Boolean);
  const n12 = E.varga(t12, 9).sign, sig = JY_PL.map(id => [id, [v5Sgn(id) === s12 && 'in the 12th', mates.includes(id) && 'with the lord of the 12th', E.varga(NAT[id].sid, 9).sign === n12 && 'in the navamsha of the 12th'].filter(Boolean)]).filter(x => x[1].length), free = v5Sgn('snode_true') === s12 && v5Asp('jupiter', 'snode_true'), W = g => `<strong>${MJ_LOKA[g][0]}</strong>, ${MJ_LOKA[g][1]}`;
  let h = `<p class="lead">Two of the old textbooks close with verses on where a soul came from and where it goes next. They do not agree with each other, and often not with themselves. In them every world but release has a term, naraka too: a soul stays until that karma is spent.</p>`;
  h += `<h4>Brihat Jataka</h4>` + table(['Question', 'Answer', 'Read from'], [tr(['Came from', W(past), `the stronger of the lights is ${grahaCell(lt)}, in the drekkana of ${esc(nm(past))}`]), tr(['Goes to', W(next), occ.length ? `${mjNames(occ)} in the 6th, 7th or 8th; ${occ.length > 1 ? `the strongest is ${esc(nm(next))}` : 'alone'}` : `nobody in the 6th, 7th or 8th; the stronger drekkana lord of the 6th and 8th is ${esc(nm(next))}`])]);
  h += `<h4>Phaladipika</h4><p>The lord of the 12th is ${grahaCell(l12)}, in ${SIGNS[ls]}. ${up.length ? `It points <strong>upward</strong>, because ${andList(up.map(esc))}.` : ''} ${down.length ? `${up.length ? 'Against that' : 'It points <strong>downward</strong>, because'}${up.length ? ', ' : ' '}${andList(down.map(esc))}.` : ''}</p>`;
  h += sig.length ? table(['Named by', 'Because it is', 'Place'], sig.map(([id, w]) => tr([JY_PL.slice(0, 7).includes(id) ? grahaCell(id) : `<strong>${esc(holdNm(id))}</strong>${lensTag(id)}`, w.join('; '), MJ_ABODE[id]]))) : '<p class="muted">No planet is tied to the 12th, so the verse names no place.</p>';
  if (free) h += `<p>${tag('release', 'm')} Ketu is in the 12th and Jupiter looks at him. That is taught as a mark of moksha, of not being born again.</p>`;
  h += v5Need('<b>Old verses, not a verdict.</b> One planet a few degrees on can turn the answer round. The verses read karma alone: they say nothing of grace, of devotion, or of who a soul belongs to.');
  h += GUESS_S('loka', 'Strength is by Shadbala. ¶The verses¶Brihat Jataka 25.14 to 15 and Phaladipika 14.22 to 23, read in English translation. The 12th house is taken at the lagna\'s own degree for its navamsha; counted another way, that line can name another planet. ¶Ketu in the 12th¶The rule for release is widely taught and credited to Parashara, but could not be checked against his text here.');
  return box('Where the soul goes: the old verses', h);
});
JY_GROUPS[0][1].push('joined', 'loka'); JY_GROUPS[1][1].push('bhrigu', 'badhaka', 'pushkara'); JY_GROUPS[4][1].push('kakshya');
