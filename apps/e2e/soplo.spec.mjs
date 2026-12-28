import { test, expect } from '@playwright/test';
import { createRequire } from 'node:module';

const AXE = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const SCREENS = [[360, 640], [390, 844], [820, 1180], [844, 390], [1024, 768], [1280, 640], [1440, 900], [1920, 950], [2560, 1300]];
const HOMES = ['amber', 'green', 'cobalt', 'ruby', 'clear', 'smoke'];

test.beforeEach(({ page }) => page.emulateMedia({ reducedMotion: 'reduce' }));

const picker = (page, i) => page.locator('.picker button').nth(i);
const home = (page) => page.locator('.scene.on');
const places = (page, selector) => page.locator(selector).evaluateAll((all) => all.map((e) => [e.getBoundingClientRect().x, e.getBoundingClientRect().y].map(Math.round)));

test('la portada dice qué vende y lleva a la primera casa', async ({ page }) => {
  await page.goto('./');
  await expect(page.locator('.hero .what')).toBeVisible();
  await page.getByRole('link', { name: 'Entrar a verlas' }).click();
  await expect(home(page)).toHaveAttribute('data-s', 'amber');
});

test('desde una ventana se entra a su casa', async ({ page }) => {
  await page.goto('./');
  await page.evaluate(() => scrollTo(0, innerHeight * 0.6));
  await page.locator('#wins [data-go=cobalt]').click();
  await expect(home(page)).toHaveAttribute('data-s', 'cobalt');
});

test('el selector recorre las seis casas sin moverse', async ({ page }) => {
  await page.goto('./#amber');
  await expect(home(page)).toHaveAttribute('data-s', 'amber');
  const before = await places(page, '.picker button');
  for (const [i, id] of HOMES.entries()) {
    await picker(page, i).click();
    await expect(home(page)).toHaveAttribute('data-s', id);
    expect(await places(page, '.picker button')).toEqual(before);
  }
});

test('de día, cambiar de lámpara no mueve los botones', async ({ page }) => {
  await page.goto('./');
  await page.locator('#una').evaluate((e) => e.scrollIntoView());
  await picker(page, 0).click();
  const before = await places(page, '.una .btn, .picker button');
  for (const i of HOMES.keys()) {
    await picker(page, i).click();
    await expect(page.locator('#pick')).toHaveValue(String(i));
    expect(await places(page, '.una .btn, .picker button')).toEqual(before);
  }
});

test('el pedido suma el envío, pide el teléfono y avisa que no se envía', async ({ page }) => {
  await page.goto('./#smoke');
  await page.locator('.c-smoke [data-want]').click();
  await expect(page.locator('#pick')).toHaveValue('5');
  await page.locator('input[value="34000"]').check();
  await expect(page.locator('#total')).toHaveText('$310.000');
  await page.getByRole('button', { name: 'Reservarla por 48 horas' }).click();
  await expect(page.locator('#tel-err')).toContainText('código de área');
  await page.locator('#tel').fill('11 5555 5555');
  await page.getByRole('button', { name: 'Reservarla por 48 horas' }).click();
  await expect(page.locator('#done')).toContainText('no se envió ni se guardó');
});

test('al apagar las seis luces la casa saluda', async ({ page }) => {
  await page.goto('./');
  await page.locator('#fin').evaluate((e) => e.scrollIntoView({ block: 'end' }));
  for (const light of await page.locator('#offs button').all()) await light.click();
  await expect(page.locator('#bye')).toHaveText('Buenas noches.');
});

test('sin WebGL se recorre igual', async ({ page }) => {
  await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });
  await page.goto('./#green');
  await expect(home(page)).toHaveAttribute('data-s', 'green');
  await expect.poll(() => page.locator('.layer[src*="green"]').evaluate((e) => e.naturalWidth)).toBeGreaterThan(0);
});

test('no hay fallas de accesibilidad', async ({ page }) => {
  await page.goto('./');
  await page.addScriptTag({ path: AXE });
  for (const place of ['#inicio', '#una', '#encargo', '#fin']) {
    await page.locator(place).evaluate((e) => e.scrollIntoView());
    await page.waitForTimeout(500);
    const { violations } = await page.evaluate(() => window.axe.run());
    expect(violations.map((v) => `${place} ${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
  }
});

for (const [width, height] of SCREENS) {
  test(`entra en ${width} × ${height} y carga todo bajo /soplo/`, async ({ page }) => {
    const wrong = [];
    page.on('response', (r) => r.status() >= 400 && wrong.push(`${r.status()} ${r.url()}`));
    page.on('pageerror', (e) => wrong.push(e.message));
    await page.setViewportSize({ width, height });
    await page.goto(process.env.APP_URL ? './' : './soplo/');
    await page.locator('#encargo').evaluate((e) => e.scrollIntoView());
    await page.waitForLoadState('networkidle');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await expect.poll(() => page.locator('.caja').evaluate((e) => e.naturalWidth)).toBeGreaterThan(0);
    expect(wrong).toEqual([]);
  });
}
