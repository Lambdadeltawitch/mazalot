// The divisional charts that are not among Parashara's sixteen, and D32, which this page made. Made-up charts only.
import { test, expect, openChart, openInside, openCtl, isPhone, faults, lowContrast } from './helpers.mjs';
const pick = async (page, k) => { await openCtl(page, 'layer'); await page.locator(isPhone(page) ? '#layersel' : '#varsel').selectOption(k); };
const LATER = ['D5', 'D6', 'D8', 'D11', 'D81', 'D108', 'D144', 'D150'];

test('the Divisional list keeps the sixteen, the later charts and the one made here apart', async ({ page }) => {
  await openChart(page); await openCtl(page, 'layer');
  const groups = await page.locator(`${isPhone(page) ? '#layersel' : '#varsel'} optgroup[label^=Divisional]`).evaluateAll(l => l.map(g => [g.label, [...g.children].map(o => o.value)]));
  expect(groups.map(g => g[0])).toEqual(['Divisional', 'Divisional: other sources', 'Divisional: made for this page']);
  expect(groups[0][1]).toEqual(['D2', 'D3', 'D4', 'D7', 'D9', 'D10', 'D12', 'D16', 'D20', 'D24', 'D27', 'D30', 'D40', 'D45', 'D60']);
  expect(groups[1][1]).toEqual(LATER); expect(groups[2][1]).toEqual(['D32']);
});

test('every chart outside the sixteen carries its caution, and the sixteen carry none', async ({ page }) => {
  test.setTimeout(90000); await openChart(page); const cap = page.locator('.caption');
  for (const k of LATER) { await pick(page, k); await expect(cap).toContainText('not one of the sixteen'); await expect(cap).not.toContainText('made for this page'); }
  await pick(page, 'D32'); await expect(cap).toContainText('made for this page'); await expect(cap).toContainText('no classical text or tradition holds it');
  await page.locator('.tabs [data-tab=positions]').click(); await expect(page.locator('.pane .vargacaution')).toContainText('made for this page'); await expect(page.locator('.pane')).toContainText(/Brahmi|Maheshvari|Kaumari|Vaishnavi|Varahi|Indrani|Chamunda|Mahalakshmi/);
  expect(await faults(page)).toEqual([]); expect(await lowContrast(page, '.vargacaution')).toEqual([]);
  await pick(page, 'D20'); await expect(cap).not.toContainText('Caution'); await expect(page.locator('.pane .vargacaution')).toHaveCount(0);
});

test('D32 is cast by its rules, and the co-occupancy counts leave it out', async ({ page }) => {
  await openChart(page);
  // [sidereal longitude, sign, Matrika]: the first and last part of a movable odd, a fixed even, a dual odd and a movable even sign, and one in the middle
  const want = [[0.1, 3, 'Brahmi'], [29.9, 10, 'Mahalakshmi'], [30.1, 11, 'Mahalakshmi'], [59.9, 4, 'Brahmi'], [60.1, 7, 'Brahmi'], [90.1, 3, 'Mahalakshmi'], [92, 1, 'Indrani']];
  expect(await page.evaluate(w => w.map(([x]) => { const v = Chart.varga(x, 32); return [x, v.sign, v.deity]; }), want)).toEqual(want);
  await openInside(page); const html = await page.evaluate(() => window.T.JY_EXTRA.cooc());
  expect(html).toMatch(/of 24<\/b> vargas/); expect(html).toContain('<td>D30</td>'); expect(html).not.toContain('<td>D32</td>'); expect(html).toContain('D32 is left out of the count');
});
