// The newer panels (lunar arc to Zi Wei Dou Shu): each draws for every kind of chart, what they say agrees with the page's own sky, and nothing gives a birth away.
import { test, expect, openInside, faults, isPhone, EXAMPLE } from './helpers.mjs';
const ANN = { id: 'a', name: 'Ann', date: '1991-01-01', time: '05:07', tz: 'Pacific/Auckland', place: 'Testville, Nowhere', lat: -36.9, lng: 174.8 };
const ZEB = { id: 'b', name: 'Zebulon', date: '1988-03-03', time: '16:41', tz: 'Asia/Tokyo', place: 'Mockton', lat: 35, lng: 139 };
const load = (page, rec) => page.evaluate(p => { T.CHARTS.splice(0, Infinity, p); T.loadChart(p); T.S.advanced = true; T.S.date = new Date(Date.UTC(2026, 11, 28, 17)); }, rec);
const WX = ['wxarc', 'wxconv', 'wxquot', 'wxkin', 'wxbalb', 'wxhuber', 'wxvenus', 'wxdeg', 'wxhelio', 'wxlocal', 'wxport', 'wxtrip', 'wxdoors'], JY = ['bhrigu', 'kakshya', 'badhaka', 'pushkara', 'joined', 'loka'], WS = ['scrolls', 'solomon', 'goetia', 'ziqpu', 'mandaean', 'ziwei'];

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
      T.S.redact = true; T.clearCache(); WX.forEach(k => { const x = T.WX_PANE[k](); if (/Testville|Mockton|174\.8/.test(x)) out.push(k + ': the birthplace in public mode'); }); if (T.CUR.time != null && !/hidden in public mode/.test(T.WX_PANE.wxlocal())) out.push('wxlocal shows in public mode'); if (!/hidden in public mode/.test(T.JY_EXTRA.loka())) out.push('loka shows in public mode'); T.S.redact = false; T.clearCache();
      return out;
    }, [WX, JY, WS])).map(x => `${who} ${x}`));
  }
  expect(bad).toEqual([]);
});

test('without a birth time the panels built on the angles ask for it, and the others name no angle and no house', async ({ page }) => {
  await openInside(page); await load(page, { ...ANN, time: null });
  const got = await page.evaluate(([WX, JY, WS]) => Object.fromEntries([...WX.map(k => [k, T.WX_PANE[k]]), ...JY.map(k => [k, T.JY_EXTRA[k]]), ...WS.map(k => [k, T.WS_PANE[k]])].map(([k, f]) => [k, f().replace(/<p class="lead">.*?<\/p>/s, '').split('<details')[0].replace(/<[^>]+>/g, ' ')])), [WX, JY, WS]);
  for (const k of ['wxquot', 'wxbalb', 'wxhuber', 'wxlocal', 'wxtrip', 'wxdoors', 'kakshya', 'badhaka', 'loka', 'ziqpu', 'mandaean', 'ziwei']) expect(got[k], k).toContain('needs the birth time');
  for (const k of ['wxarc', 'wxconv', 'wxdeg', 'wxport', 'solomon', 'goetia', 'pushkara']) expect(got[k], k).not.toMatch(/Ascendant|Midheaven|\d(st|nd|rd|th) house/);
});

test('every date they give is right: the arc, the turning angles, the Moon\'s meeting, the Bhrigu Bindu and the Black Moon', async ({ page }) => {
  await openInside(page); await load(page, ANN);
  const got = await page.evaluate(() => {
    const E = T.E, N = T.NAT, Y = 864e5 * E.YEAR, b = +T.BIRTH.date, day = t => new Date(b + (t - b) / E.YEAR), when = html => [...html.matchAll(/data-when="(\d+)"[\s\S]*?<\/td><td>([\s\S]*?)<\/td>/g)].map(m => [+m[1], m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()]), A = { '☌': 0, '□': 90, '△': 120, '☍': 180 }, id = n => Object.keys(N).find(k => N[k].name === n), worst = {}, n = {};
    const note = (k, off) => { worst[k] = Math.max(worst[k] || 0, off); n[k] = (n[k] || 0) + 1; }, moon = d => E.bodyEcl('Moon', d).lon;
    for (const [t, x] of when(T.WX_PANE.wxarc())) { const m = x.match(/^(.*?) ([☌□△☍]) \w+ (.*)$/); if (!m) continue; note('arc', Math.abs(E.sep(N[id(m[1])].trop + moon(day(t)) - N.moon.trop, N[id(m[3])].trop) - A[m[2]])); }
    for (const [t, x] of when(T.WX_PANE.wxquot())) { const m = x.match(/^(.*?) ([☌☍]) \w+ (.*)$/), c = E.houseCusps(E.time(day(t)), T.BIRTH.lat, T.BIRTH.lng, 'placidus'); note('angles', Math.abs(E.sep(c[id(m[1]) === 'asc' ? 0 : 9], N[id(m[3])].trop) - A[m[2]])); }
    for (const [t] of when(T.WX_PANE.wxkin())) note('moon', E.sep(moon(new Date(t)), moon(day(t))));
    const x = T.XC.bhrigu(N.node_true.sid, N.moon.sid), nm = { Jupiter: 1, Saturn: 1, Uranus: 1, Neptune: 1, Pluto: 1 }; for (const m of T.JY_EXTRA.bhrigu().matchAll(/data-when="(\d+)"[\s\S]*?<strong>(\w+)[^<]*<\/strong><\/td><td>(on it|opposite)/g)) if (nm[m[2]]) note('bindu', Math.abs(E.sep(E.bodyEcl(m[2], new Date(+m[1])).lon - E.lahiri(E.time(new Date(+m[1]))), x) - (m[3] === 'opposite' ? 180 : 0)));
    for (const [t, w] of when(T.bmClockPane())) note('lilith', Math.abs(E.sep(E.meanLilith(E.time(new Date(t))), N.lilith_mean.trop) - (/opposite/.test(w) ? 180 : 0)));
    return { worst, n };
  });
  for (const k of ['arc', 'angles', 'moon', 'bindu', 'lilith']) { expect(got.n[k], k).toBeGreaterThan(1); expect(got.worst[k], k).toBeLessThan(k === 'angles' ? 0.05 : 0.001); }
});

test('Zi Wei: the ten-year periods wait for the choice, which Da Yun shares, and man and woman run opposite ways', async ({ page }) => {
  await openInside(page); await load(page, ZEB);
  const got = await page.evaluate(() => { const ages = () => [...T.WS_PANE.ziwei().matchAll(/<td>(\d+) to \d+<\/td>/g)].map(m => +m[1]), set = g => localStorage.setItem('natal-orrery.bzsex', JSON.stringify({ [T.CUR.id]: { g } })); const none = ages(); set('woman'); const w = ages(); set('man'); const m = ages(); return { none, w, m }; });
  expect(got.none).toEqual([]); expect(got.w).toHaveLength(12); expect(got.m[0]).toBe(got.w[0]); expect(got.m[1]).toBe(got.w[11]); expect(got.m[11]).toBe(got.w[1]);
});

test('the lens names the devis in the newer Vedic panels, and the classical lens does not', async ({ page }) => {
  await openInside(page); await load(page, ANN);
  const got = await page.evaluate(() => { const all = () => ['badhaka', 'joined', 'loka'].map(k => T.JY_EXTRA[k]()).join(''); T.S.shakta = true; const a = all(); T.S.shakta = false; const b = all(); T.S.shakta = true; return [/Tara|Kali|Kamala/.test(a), /Tara|Kali|Kamala/.test(b)]; });
  expect(got).toEqual([true, false]);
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
