import { expect, test } from '@playwright/test';

test('a previous cleanup cannot discard a later A4 export', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => {
    window.print = () => {};
    const schedule = window.setTimeout.bind(window);
    window.cleanups = [];
    window.setTimeout = (fn, delay, ...args) => {
      if (delay === 60_000) window.cleanups.push(fn);
      return schedule(fn, delay, ...args);
    };
  });
  const button = page.getByRole('button', { name: 'Export PDF' });
  await button.click();
  await expect.poll(() => page.evaluate(() => window.cleanups.length)).toBe(1);
  await page.getByLabel('Source text').fill('ink\n'.repeat(32));
  await page.getByRole('tab', { name: /materials/i }).click();
  await page.getByLabel('Paper size').selectOption('a4');
  await expect(page.locator('#outputCanvas')).toHaveAttribute('height', '1556');
  const count = Number(await page.locator('#pageCount').textContent());
  expect(count).toBeGreaterThan(1);
  await button.click();
  await expect.poll(() => page.evaluate(() => window.cleanups.length), { timeout: 12_000 }).toBe(2);
  await page.evaluate(() => window.cleanups[0]());
  const pages = page.locator('.print-page canvas');
  await expect(pages).toHaveCount(count);
  await expect(pages.first()).toHaveAttribute('height', '1556');
  await expect(pages.first()).toHaveAttribute('width', '1100');
  const size = await page.locator('.print-document').evaluate(el =>
    ['width', 'height'].map(axis => el.style.getPropertyValue('--print-page-' + axis)));
  expect(size).toEqual(['210mm', '297mm']);
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  await expect(pages).toHaveCount(0);
});

test('a failed print releases pages and allows a retry', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => { window.print = () => { throw new Error('Unavailable'); }; });
  const button = page.getByRole('button', { name: 'Export PDF' });
  await button.click();
  await expect(page.locator('#systemMessage')).toContainText('PDF export failed');
  await expect(page.locator('.print-page')).toHaveCount(0);
  await expect(button).toBeEnabled();
  await page.evaluate(() => { window.print = () => {}; });
  await button.click();
  await expect(page.locator('.print-page').first()).toBeAttached();
});

test('Chromium emits one physical PDF sheet per preview page for every format', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Playwright PDF generation uses Chromium');
  await page.goto('/');
  await page.evaluate(() => { window.print = () => { window.prepared = true; }; });
  await page.getByLabel('Source text').fill('A page of ink.\n'.repeat(35));
  await page.getByRole('tab', { name: /materials/i }).click();
  for (const [format, width, height] of [
    ['letter', 612, 792], ['a4', 595.28, 841.89], ['legal', 612, 1008],
    ['cardstock', 360, 504], ['business', 252, 144], ['square', 432, 432],
  ]) {
    await page.getByLabel('Paper size').selectOption(format);
    await page.evaluate(() => { window.prepared = false; });
    await page.getByRole('button', { name: 'Export PDF' }).click();
    await page.waitForFunction(() => window.prepared);
    const count = Number(await page.locator('#pageCount').textContent());
    expect(count).toBeGreaterThan(1);
    const pdf = await page.pdf({ preferCSSPageSize: true });
    const boxes = [...pdf.toString('latin1').matchAll(/\/MediaBox\s*\[0 0 ([\d.]+) ([\d.]+)\]/g)];
    expect(boxes, format).toHaveLength(count);
    for (const [, w, h] of boxes) {
      expect(Math.abs(Number(w) - width), format).toBeLessThan(1.5);
      expect(Math.abs(Number(h) - height), format).toBeLessThan(1.5);
    }
  }
});

test('a canvas failure during snapshot preparation leaves export usable', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#engineStatus')).toHaveText('Ready');
  await page.evaluate(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function () {
      HTMLCanvasElement.prototype.getContext = original;
      throw new Error('Canvas unavailable');
    };
    window.print = () => {};
  });
  const button = page.getByRole('button', { name: 'Export PDF' });
  await button.click();
  await expect(page.locator('#systemMessage')).toContainText('PDF export failed');
  await expect(page.locator('#engineStatus')).toHaveText('Ready');
  await expect(button).toBeEnabled();
  await button.click();
  await expect(page.locator('.print-page canvas').first()).toBeAttached();
});
