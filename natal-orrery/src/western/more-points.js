// ---------- more readings of the birth chart: each degree by itself, the chart from the Sun, directions, the portrait of a point, the lords of the light, and what the Greeks placed after death ----------
wxAdd('wxdeg', 'Degree by degree', () => {
  const ids = mcPts(), near = l => ids.filter(k => E.sep(NAT[k].trop, l) < 3), own = {}; ids.forEach(id => { (own[XC.monoLord(NAT[id].trop)] ??= []).push(id); });
  const top = Object.entries(own).sort((a, b) => b[1].length - a[1].length)[0];
  let h = `<p class="lead">Three old and new ways to read the exact degree and not only the sign: its twelfth-part, the planet that owns it, and its number in the Sabian series.</p>`;
  h += table(['Point', 'Twelfth-part', 'Owner of the degree', 'Sabian number'], ids.map(id => { const l = NAT[id].trop, z = XC.twelfth(l), n = near(z); return tr([`<strong>${wxName(id)}</strong><br><span class="mono tiny">${posShort(l)}</span>`, `<span class="mono">${posShort(z)}</span>${tu() ? '' : ` <span class="tiny">${ord(E.houseOf(z, NAT_CUSPS))} house</span>`}${n.length ? `<br><span class="tiny">on ${n.map(wxName).join(', ')}</span>` : ''}`, wxName(XC.monoLord(l)), `${SIGNS[Math.floor(l / 30)]} ${Math.floor(l % 30) + 1}`]); }));
  h += `<p>${wxName(top[0])} owns the most degrees here: those of ${andList(top[1].map(wxName))}.</p>`;
  h += GUESS_S('wxdeg', 'The twelfth-part multiplies the degrees inside a sign by twelve and counts on from the start of that sign. Its owner list (monomoiria) gives the first degree of a sign to the sign\'s lord, and the others to the planets in the order Saturn, Jupiter, Mars, Sun, Venus, Mercury, Moon. ¶Sabian symbols¶The number is always rounded up, so 0°01′ is the first degree. The symbols themselves, given by Elsie Wheeler to Marc Edmund Jones in 1925, are not printed here: look the number up in his book or in Dane Rudhyar\'s.');
  return box('Degree by degree', h);
});
wxAdd('wxhelio', 'From the Sun', () => {
  const B = ['Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'], P = Object.fromEntries(B.map(b => [b, E.helioEcl(b, BIRTH.date).lon])), A = B.flatMap((a, i) => B.slice(i + 1).flatMap(b => WC.ASP.slice(0, 5).map(([d, n, g]) => ({ a, b, n, g, o: Math.abs(E.sep(P[a], P[b]) - d) })))).filter(x => x.o <= 3).sort((x, y) => x.o - y.o);
  let h = `<p class="lead">The same moment seen from the Sun. There is no Moon, no rising sign and no planet going backward, and the Earth has a place of her own, opposite the Sun of the birth chart.</p>`;
  h += table(['Planet', 'Seen from the Sun', 'Seen from the Earth'], B.map(b => tr([`<strong>${b}</strong>`, `<span class="mono">${posShort(P[b])}</span>`, b === 'Earth' ? '<span class="muted">none</span>' : `<span class="mono">${posShort(NAT[b.toLowerCase()].trop)}</span>`])));
  h += `<h4>Angles within 3°</h4>` + (A.length ? table(['Angle', 'Off by'], A.map(x => tr([`<strong>${x.a}</strong> ${x.g} <span class="tiny">${x.n}</span> <strong>${x.b}</strong>`, dm(x.o)]))) : '<p class="muted">None.</p>');
  h += GUESS_S('wxhelio', `Heliocentric longitudes, tropical, without light-time.${tu() ? ' Without a birth time Mercury can be off by up to 3°, and the others by less.' : ''}`);
  return box('The chart seen from the Sun', wheelBtns('tropical') + h);
});
const MP_DIR = 'north,north-northeast,northeast,east-northeast,east,east-southeast,southeast,south-southeast,south,south-southwest,southwest,west-southwest,west,west-northwest,northwest,north-northwest'.split(',');
wxAdd('wxlocal', 'Local space', () => {
  if (tu()) return proNeedTime('Local space');
  if (S.redact) return box('Local space', v5Need('Local space is hidden in public mode, because the directions would tell the birthplace.'));
  const R = MC_SKY.map(id => { const l = NAT[id].trop, k = ID_NAME[id], q = E.eclToHor(l, id === 'lilith_mean' ? 0 : E.bodyEcl(k, BIRTH.date).lat, BIRTH.date, BIRTH.lat, BIRTH.lng); return { id, az: q.az, alt: q.alt }; }).sort((a, b) => a.az - b.az);
  let h = `<p class="lead">Where to look for each planet from the birthplace at the moment of birth: which way to face, and whether it stood in the sky or under the ground. Followed over the map, each direction is a line of that planet.</p>`;
  h += table(['Point', 'Face', 'Compass', 'Height'], R.map(x => tr([`<strong>${wxName(x.id)}</strong>`, MP_DIR[Math.round(x.az / 22.5) % 16], `<span class="mono">${x.az.toFixed(1)}°</span>`, `${Math.abs(x.alt).toFixed(0)}° ${x.alt >= 0 ? 'above the horizon' : 'below it'}`])));
  h += GUESS_S('wxlocal', 'Directions are counted from true north through east, not from a compass needle. Height is without refraction. The use of these lines in the home and in travel is Michael Erlewine\'s, from the 1970s. The Black Moon is taken on the ecliptic.');
  return box('Local space', h);
});
const mpIds = () => mcPts().filter(id => id !== 'sun');
wxAdd('wxport', 'Portrait of a point', () => {
  const ids = mpIds(), id = ids.includes(V5.wxPort) ? V5.wxPort : 'moon', tz = tzOf(), all = mcPts(), d = E.A.SearchSunLongitude(NAT[id].trop, E.A.MakeTime(new Date(+BIRTH.date + 432e5)), 367).date, c = E.houseCusps(E.time(d), BIRTH.lat, BIRTH.lng, 'porphyry'), ang = tu() || S.redact ? [] : [['asc', c[0]], ['mc', c[9]]];
  let h = `<p class="lead">In the year after birth the Sun passes the place of every point of the chart. The sky at that moment is read as a chart of the point itself: how it lives, inside the person who carries it.</p>` + v5Chips('wxPort', ids.map(k => [k, proName(k)]), 'Point', id);
  h += `<p>The Sun reaches the place of <strong>${wxName(id)}</strong> on <strong>${S.redact || tu() ? fdate(d, tz) : fdt(d, tz)}</strong>.</p>` + table(['Point', 'Place', 'Within 1° of the birth chart'], ang.concat(MC_SKY.map(b => [b, mcLon(b, +d)])).map(([b, l]) => tr([`<strong>${wxName(b)}</strong>`, `<span class="mono">${posShort(l)}</span>`, mcAspTxt(mcAsp(l, all, 1))])));
  h += GUESS_S('wxport', `Known as persona charts, a modern method with no old source. Its authors use the planets and asteroids; offering it for the Black Moon, the node and the angles is this page's own step. The chart is cast for the birthplace.${S.redact ? ' In public mode its hour and angles are not shown.' : ''}${tu() ? ' Without a birth time the angles are left out.' : ''}`);
  return box('Portrait of a point', h);
});
wxAdd('wxtrip', 'Lords of the light', () => {
  if (tu()) return proNeedTime('The lords of the light');
  const day = wxDay(), lt = day ? 'sun' : 'moon', s = Math.floor(NAT[lt].trop / 30), L = XC.tripLords(s, day);
  let h = `<p class="lead">Dorotheus judged the fortunes of a whole life from three planets: the lords of the element in which the light of the day or the night stands. The first has the opening of life, the second the middle, and the third shares in both and has the end.</p><p>Born by ${day ? 'day' : 'night'}, with the ${day ? 'Sun' : 'Moon'} in ${SIGNS[s]}.</p>`;
  h += table(['Part of life', 'Lord', 'Place', 'House, by whole signs'], L.map((g, i) => tr([['The first', 'The second', 'The third'][i], `<strong>${wxName(g)}</strong>`, `<span class="mono">${posShort(NAT[g].trop)}</span>`, ord(NAT[g].wsH)])));
  h += GUESS_S('wxtrip', 'The triplicity lords of Dorotheus: fire has the Sun, Jupiter and Saturn, earth Venus, the Moon and Mars, air Saturn, Mercury and Jupiter, water Venus, Mars and the Moon. By night the first two change places. ¶No dates¶The old authors set the lengths of the three parts by the length of life. This panel gives no dates, because it makes no claim about that.');
  return box('The lords of the light', h);
});
wxAdd('wxdoors', 'After death: the Greek places', () => {
  if (tu()) return proNeedTime('After death: the Greek places');
  const a = Math.floor(NAT.asc.trop / 30), ids = mcPts(), inS = s => ids.filter(id => Math.floor(NAT[id].trop / 30) === s), nm2 = L => L.length ? L.map(wxName).join(', ') : '<span class="muted">nobody</span>';
  let h = `<p class="lead">The Greek astrologers gave three places of the chart to the end of life and what follows, and the philosophers gave the soul two doors in the zodiac: one to come in by and one to leave by.</p>`;
  h += `<h4>The places</h4>` + table(['Place', 'Name', 'Holds', 'Lord'], [[2, 'the Gate of Hades', 'livelihood; the way under the earth'], [4, 'the place under the earth', 'what comes after death, and hidden things'], [7, 'the setting place', 'death, in the oldest scheme'], [8, 'the idle place', 'death']].map(([n, name, what]) => { const s = (a + n - 1) % 12, g = RULER[s]; return tr([`<strong>${ord(n)}</strong><br><span class="tiny">${SIGNS[s]}</span>`, `${name}<br><span class="tiny">${what}</span>`, nm2(inS(s)), `${wxName(g)}<br><span class="tiny">in the ${ord(NAT[g].wsH)}</span>`]); }));
  h += `<h4>The two doors</h4>` + table(['Door', 'What passes', 'Place in this chart', 'Who stands in it'], [[3, 'Cancer', 'souls coming down into birth'], [9, 'Capricorn', 'souls going up again']].map(([s, n, w]) => tr([`<strong>${n}</strong>`, w, ord((s - a + 12) % 12 + 1), nm2(inS(s))])));
  h += GUESS_S('wxdoors', 'Places are whole signs from the rising one. The doors are in Porphyry, On the Cave of the Nymphs, after Numenius. He writes of all souls and not of birth charts, so reading them from one is this page\'s own step. None of this says when anyone dies, or where a soul goes.');
  return box('After death: the Greek places', h);
});
// ----- her own calendar -----
YL_SUBS.push(['bmclock', 'Black Moon clock']);
function bmClockPane() {
  const tz = tzOf(), p = place(), ids = mcPts(), l0 = NAT.lilith_mean.trop, f = t => mcLon('lilith_mean', t), t0 = S.date - 5 * WXY, J = jyMemo('bmclock', +S.date, () => WC.crossings(f, WC.track(f, t0, t0 + 20 * WXY, 60 * 864e5), [{ lon: l0, w: 'returns to' }, { lon: l0 + 180, w: 'stands opposite' }])), nx = J.find(x => x.t > +S.date);
  let h = `<p class="lead">The Black Moon goes round the zodiac in about eight years and ten months. She comes back to her birth place once in that time, and halfway through she stands across from it.</p>`;
  h += table(['When', 'What', 'The Moon then'], J.map(x => tr([`${fdt(new Date(x.t), tz)}<br>${dayBtn(x.t, tz)}`, `She ${x.T.w} her birth place`, E.moonPhase(new Date(x.t)).phase], x === nx ? 'class="cur"' : '')));
  if (nx) { const c = E.houseCusps(E.time(new Date(nx.t)), p.lat, p.lng, 'porphyry'); h += `<h4>The next one, cast for ${esc(p.name)}</h4>` + table(['Point', 'Place', 'Within 1° of the birth chart'], [['asc', c[0]], ['mc', c[9]]].concat(MC_SKY.map(b => [b, mcLon(b, nx.t)])).map(([b, l]) => tr([`<strong>${wxName(b)}</strong>`, `<span class="mono">${posShort(l)}</span>`, mcAspTxt(mcAsp(l, ids, 1))]))); }
  h += GUESS_S('bmclock', `The mean Black Moon, at an even pace, and not the true one, which swings up to 30° to either side.${tu() ? ' Without a birth time a date can be off by about an hour.' : ''} A minute of birth time moves each of these by about a minute, which is a quarter of a degree of the Ascendant.`);
  return box('The Black Moon clock', h);
}
