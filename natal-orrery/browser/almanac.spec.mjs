// The almanac (Timing, Moon and hours): known events of known months, the calendar file, and the date it moves to.
import { test, expect, openChart, openCtl, setDate, faults, lowText } from './helpers.mjs';
import { readFile } from 'node:fs/promises';
test.use({ navMode: 'places' });
const open = async (page, day) => {
  await openChart(page); await setDate(page, day);
  await page.evaluate(() => document.querySelector('[data-quarter=timing]').click());
  await page.evaluate(() => { const r = document.querySelector('[data-row="timing:moon#Almanac"]'); r.click(); });
};
const box = page => page.locator('section.box', { has: page.locator('h3', { hasText: 'Almanac' }) });

test('August 2026 holds its two eclipses, and a year its four seasons', async ({ page }) => {
  await open(page, '2026-08-15T12:00');
  const b = box(page);
  await expect(b.locator('h4')).toHaveText('The sky in August 2026');
  await expect(b).toContainText('with a total solar eclipse');
  await expect(b).toContainText('with a partial lunar eclipse');
  await expect(b).toContainText('Sun enters Virgo');
  expect(await faults(page)).toEqual([]); expect((await lowText(page)).low).toEqual([]);
  await b.locator('[data-v5="almSpan:y"]').click();
  await expect(box(page).locator('h4')).toHaveText('The sky in 2026');
  for (const s of ['the March equinox', 'the June solstice', 'the September equinox', 'the December solstice', 'Saturn conjunction Neptune']) await expect(box(page)).toContainText(s);
  expect(await faults(page)).toEqual([]);
  await box(page).locator('#almnext').click();
  await expect(box(page).locator('h4')).toHaveText('The sky in 2027');
});

test('the calendar file holds every event listed and nothing of the chart', async ({ page }) => {
  await open(page, '2026-08-15T12:00');
  const n = await box(page).locator('[data-almt]').count();
  const [dl] = await Promise.all([page.waitForEvent('download'), box(page).locator('[data-almics]').click()]);
  expect(dl.suggestedFilename()).toBe('almanac-august-2026.ics');
  const t = await readFile(await dl.path(), 'utf8');
  expect(t.match(/BEGIN:VEVENT/g).length).toBe(n);
  expect(new Set(t.replace(/\r\n /g, '').match(/^UID:.*$/gm)).size).toBe(n);
  expect(t.split('\r\n').filter(l => Buffer.byteLength(l) > 75)).toEqual([]);
  expect(t).not.toMatch(/birth|example/i);
});

test('a time pressed moves the date there', async ({ page }) => {
  await open(page, '2026-08-15T12:00');
  const t = box(page).locator('[data-almt]').first(), at = await t.getAttribute('data-almt'); await t.click(); await page.locator('[data-quarter=chart]').first().click(); await openCtl(page, 'date');
  await expect(page.locator('#dt')).toHaveValue(await page.evaluate(t => { const d = new Date(+t), p = n => String(n).padStart(2, '0'), z = new Date(d.toLocaleString('en-US', { timeZone: 'America/Chicago' })); return `${z.getFullYear()}-${p(z.getMonth() + 1)}-${p(z.getDate())}T${p(z.getHours())}:${p(z.getMinutes())}`; }, at));
});
