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
  await page.getByLabel('Source text').fill('ink '.repeat(1000));
  await page.getByRole('tab', { name: /materials/i }).click();
  await page.getByLabel('Paper size').selectOption('a4');
  await expect(page.locator('#outputCanvas')).toHaveAttribute('height', '1556');
  const count = Number(await page.locator('#pageCount').textContent());
  expect(count).toBeGreaterThan(1);
  await button.click();
  await expect.poll(() => page.evaluate(() => window.cleanups.length)).toBe(2);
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
