// The newer panels (lunar arc and the others): each draws for every kind of chart, what they say agrees with the page's own sky, and nothing gives a birth away.
import { test, expect, openInside, faults, isPhone, EXAMPLE } from './helpers.mjs';
const ANN = { id: 'a', name: 'Ann', date: '1991-01-01', time: '05:07', tz: 'Pacific/Auckland', place: 'Testville, Nowhere', lat: -36.9, lng: 174.8 };
const ZEB = { id: 'b', name: 'Zebulon', date: '1988-03-03', time: '16:41', tz: 'Asia/Tokyo', place: 'Mockton', lat: 35, lng: 139 };
const load = (page, rec) => page.evaluate(p => { T.CHARTS.splice(0, Infinity, p); T.loadChart(p); T.S.advanced = true; T.S.date = new Date(Date.UTC(2026, 11, 28, 17)); }, rec);
const WX = ['wxarc', 'wxconv', 'wxquot', 'wxkin', 'wxbalb', 'wxhuber', 'wxvenus', 'wxdeg', 'wxhelio', 'wxlocal', 'wxport', 'wxtrip', 'wxdoors'], JY = ['kakshya'], WS = [];

test('the newer panels draw, with and without a birth time, near the poles, on the equator, before the birth and in public mode', async ({ page }) => {
  test.setTimeout(180000); await openInside(page); const bad = [];
  for (const [who, rec] of [['timed', ANN], ['other', ZEB], ['untimed', { ...ANN, time: null }], ['polar', { ...ANN, lat: 74 }], ['polar south', { ...ANN, lat: -78 }], ['equator', { ...ANN, lat: 0 }]]) {
    await load(page, rec);
    bad.push(...(await page.evaluate(([WX, JY, WS]) => {
      const out = [], look = (k, f) => { let x; try { x = f().replace(/<[^>]+>/g, ' '); } catch (e) { out.push(`${k}: ${e.message}`); return; } const m = x.match(/NaN|undefined|Invalid|null|Infinity|\[object/); if (m || x.length < 60) out.push(`${k}: ${m ? m[0] : 'too short'}`); };
      const all = t => { WX.forEach(k => look(k + t, T.WX_PANE[k])); JY.forEach(k => look(k + t, T.JY_EXTRA[k])); WS.forEach(k => look(k + t, T.WS_PANE[k])); look('bmclock' + t, T.bmClockPane); };
      all(''); const now = T.S.date;
      for (const id of T.mpIds()) { T.V5.wxPort = id; look('wxport ' + id, T.WX_PANE.wxport); } T.V5.wxPort = 'moon'; T.V5.wxBalb = 'full'; look('wxbalb full', T.WX_PANE.wxbalb); T.V5.wxBalb = 'cut'; T.V5.kakG = 'jupiter'; look('kakshya jupiter', T.JY_EXTRA.kakshya); T.V5.kakG = 'saturn';
      T.S.date = new Date(Date.UTC(1950, 1, 1)); all(' before birth'); T.S.date = now;
      T.S.redact = true; T.clearCache(); WX.forEach(k => { const x = T.WX_PANE[k](); if (/Testville|Mockton|174\.8/.test(x)) out.push(k + ': the birthplace in public mode'); }); if (T.CUR.time != null && !/hidden in public mode/.test(T.WX_PANE.wxlocal())) out.push('wxlocal shows in public mode'); T.S.redact = false; T.clearCache();
      return out;
    }, [WX, JY, WS])).map(x => `${who} ${x}`));
  }
  expect(bad).toEqual([]);
});

test('without a birth time the panels built on the angles ask for it, and the others name no angle and no house', async ({ page }) => {
  await openInside(page); await load(page, { ...ANN, time: null });
  const got = await page.evaluate(([WX, JY, WS]) => Object.fromEntries([...WX.map(k => [k, T.WX_PANE[k]]), ...JY.map(k => [k, T.JY_EXTRA[k]]), ...WS.map(k => [k, T.WS_PANE[k]])].map(([k, f]) => [k, f().replace(/<p class="lead">.*?<\/p>/s, '').split('<details')[0].replace(/<[^>]+>/g, ' ')])), [WX, JY, WS]);
  for (const k of ['wxquot', 'wxbalb', 'wxhuber', 'wxlocal', 'wxtrip', 'wxdoors', 'kakshya']) expect(got[k], k).toContain('needs the birth time');
  for (const k of ['wxarc', 'wxconv', 'wxdeg', 'wxport']) expect(got[k], k).not.toMatch(/Ascendant|Midheaven|\d(st|nd|rd|th) house/);
});

test('every date they give is right: the arc, the turning angles, the Moon\'s meeting and the Black Moon', async ({ page }) => {
  await openInside(page); await load(page, ANN);
  const got = await page.evaluate(() => {
    const E = T.E, N = T.NAT, Y = 864e5 * E.YEAR, b = +T.BIRTH.date, day = t => new Date(b + (t - b) / E.YEAR), when = html => [...html.matchAll(/data-when="(\d+)"[\s\S]*?<\/td><td>([\s\S]*?)<\/td>/g)].map(m => [+m[1], m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()]), A = { '☌': 0, '□': 90, '△': 120, '☍': 180 }, id = n => Object.keys(N).find(k => N[k].name === n), worst = {}, n = {};
    const note = (k, off) => { worst[k] = Math.max(worst[k] || 0, off); n[k] = (n[k] || 0) + 1; }, moon = d => E.bodyEcl('Moon', d).lon;
    for (const [t, x] of when(T.WX_PANE.wxarc())) { const m = x.match(/^(.*?) ([☌□△☍]) \w+ (.*)$/); if (!m) continue; note('arc', Math.abs(E.sep(N[id(m[1])].trop + moon(day(t)) - N.moon.trop, N[id(m[3])].trop) - A[m[2]])); }
    for (const [t, x] of when(T.WX_PANE.wxquot())) { const m = x.match(/^(.*?) ([☌☍]) \w+ (.*)$/), c = E.houseCusps(E.time(day(t)), T.BIRTH.lat, T.BIRTH.lng, 'placidus'); note('angles', Math.abs(E.sep(c[id(m[1]) === 'asc' ? 0 : 9], N[id(m[3])].trop) - A[m[2]])); }
    for (const [t] of when(T.WX_PANE.wxkin())) note('moon', E.sep(moon(new Date(t)), moon(day(t))));
    for (const [t, w] of when(T.bmClockPane())) note('lilith', Math.abs(E.sep(E.meanLilith(E.time(new Date(t))), N.lilith_mean.trop) - (/opposite/.test(w) ? 180 : 0)));
    return { worst, n };
  });
  for (const k of ['arc', 'angles', 'moon', 'lilith']) { expect(got.n[k], k).toBeGreaterThan(1); expect(got.worst[k], k).toBeLessThan(k === 'angles' ? 0.05 : 0.001); }
});

test('what the notes say of an uncertain birth time is so, and the arc table keeps to the aspects of its dates', async ({ page }) => {
  await openInside(page); const at = async time => { await load(page, { ...ANN, time }); return page.evaluate(() => { const rows = h => [...h.matchAll(/data-when="(\d+)"[\s\S]*?<\/td><td>([\s\S]*?)<\/td>/g)].map(m => [+m[1], m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()]); const arc = T.WX_PANE.wxarc(); return { arc: rows(arc), clock: rows(T.bmClockPane()), sextile: /sextile/.test(arc), note: arc + T.bmClockPane(), angles: /Ascendant|Midheaven/.test(T.bmClockPane().split('cast for')[1].split('</table>')[0]) }; }); };
  const off = (A, B, pick) => Math.max(0, ...A.filter(([, x]) => pick(x)).map(([t, x]) => { const same = B.filter(([u, y]) => y === x).map(([u]) => Math.abs(u - t)); return same.length ? Math.min(...same) / 864e5 : 0; })), moon = x => /(^| )Moon/.test(x.replace(/Black Moon/g, '')), plain = x => !moon(x) && !/Ascendant|Midheaven/.test(x);
  const a = await at('12:00'), b = await at('13:00'), c = await at('00:00'), d = await at('23:59'), none = await at(null);
  expect(off(a.arc, b.arc, plain)).toBeLessThan(7); expect(off(a.arc, b.arc, moon)).toBeGreaterThan(10); expect(off(a.arc, b.arc, moon)).toBeLessThan(25);
  for (const x of [c, d]) { expect(off(a.arc, x.arc, plain)).toBeLessThan(80); expect(off(a.clock, x.clock, () => true)).toBeGreaterThan(0.45); expect(off(a.clock, x.clock, () => true)).toBeLessThan(0.55); }
  expect(a.sextile).toBe(false); expect(a.angles).toBe(true); expect(none.angles).toBe(false); expect(none.note).toContain('off by half a day'); expect(none.note).toContain('off by two months or a little more');
});

test('"Show on wheel" in a table stays on one line in the old tabs too', async ({ page }) => {
  await openInside(page); await load(page, ANN);
  for (const id of ['western:wxdates', 'western:wxarc', 'jyotish:kakshya', 'western:wxkin']) { await page.evaluate(id => { T.pinOpen(id); T.render(); }, id); const h = await page.locator('td .chip[data-when]').evaluateAll(l => Math.max(...l.map(e => e.offsetHeight))); expect(h, id).toBeGreaterThan(0); expect(h, id).toBeLessThan(48); }
});

test('a portrait is the first time after birth that the Sun reaches the point, for every point and birth', async ({ page }) => {
  await openInside(page); const bad = [];
  for (let i = 0; i < 24; i++) { const date = new Date(Date.UTC(1950 + Math.floor(i * 2.6), (i * 7) % 12, 1 + (i * 11) % 27)).toISOString().slice(0, 10); await load(page, { ...ANN, date, time: i % 4 ? '12:00' : null });
    bad.push(...await page.evaluate(() => T.mpIds().flatMap(id => { const d = T.mpSun(T.NAT[id].trop), days = (d - T.BIRTH.date) / 864e5, off = T.E.sep(T.E.A.SunPosition(d).elon, T.NAT[id].trop), x = []; if (days < 0 || days > 366) x.push(`${T.CUR.date} ${id}: ${days} days`); if (off > 0.001) x.push(`${T.CUR.date} ${id}: off by ${off}`); return x; }))); }
  expect(bad).toEqual([]);
});

test('the lords of the light are two parts of life and a helper, and After death lists as many places as it says', async ({ page }) => {
  await openInside(page); await load(page, ANN); const [trip, doors] = await page.evaluate(() => [T.WX_PANE.wxtrip(), T.WX_PANE.wxdoors()]);
  for (const t of ['The earlier part', 'The later part', 'All through']) expect(trip).toContain(t); expect(trip).not.toMatch(/has the end/);
  expect(doors).toContain('tied four places'); expect(doors.split('<h4>The two doors')[0].match(/<strong>\d(st|nd|rd|th)<\/strong>/g)).toHaveLength(4);
});

test.describe('in the four places', () => {
  test.use({ navMode: 'places' });
  test('every newer panel has its row in Chart or Timing, fits the screen with the wheel shown and hidden, and keeps its buttons on one line', async ({ page }) => {
    test.setTimeout(120000); await openInside(page); await page.locator('#impfile').setInputFiles(EXAMPLE); await expect(page.locator('.msgbar')).toContainText('Imported'); const bad = [], phone = isPhone(page);
    const timing = ['wxarc', 'wxconv', 'wxquot', 'wxkin', 'wxbalb', 'wxhuber', 'wxvenus', 'kakshya', 'bmclock'], all = [...WX.map(k => 'western:' + k), ...JY.map(k => 'jyotish:' + k), ...WS.map(k => 'world:' + k), 'yours:bmclock'];
    for (const id of all) for (const away of phone ? [false] : [false, true]) {
      await page.evaluate(([id, away]) => { T.S.advanced = true; T.pinOpen(id); T.render(); const b = document.querySelector('[data-wheelaway]'); if (away && b) b.click(); }, [id, away]); await page.waitForTimeout(30);
      const got = await page.evaluate(() => { const on = document.querySelector('[data-quarter][aria-current]'); return { place: on && on.dataset.quarter, tall: [...document.querySelectorAll('.pane td .chip')].filter(e => e.offsetHeight > 48).length, wide: [...document.querySelectorAll('.pane *')].filter(e => ['auto', 'scroll'].includes(getComputedStyle(e).overflowX) && e.scrollWidth > e.clientWidth + 1).length }; });
      const want = timing.includes(id.split(':')[1]) ? 'timing' : 'chart'; if (got.place !== want) bad.push(`${id}: in ${got.place}`); if (got.tall) bad.push(`${id}: ${got.tall} tall buttons`); if (got.wide && page.viewportSize().width >= 390) bad.push(`${id}: a table runs off`);
      bad.push(...(await faults(page)).map(f => `${id}${away ? ', wheel hidden' : ''}: ${f}`));
    }
    expect(bad).toEqual([]);
  });
});
