import { expect, test } from '@playwright/test';

test('fixed readability samples repeat exactly and distinguish cursive from print', async ({ page }) => {
  const capture = async () => {
    await page.goto('/docs/render-checks.html');
    const samples = page.locator('main canvas');
    await expect(samples).toHaveCount(10);
    return samples.evaluateAll(canvases => canvases.map(canvas => canvas.toDataURL()));
  };
  const first = await capture();
  for (let i = 0; i < first.length; i += 2) {
    expect(first[i] !== first[i + 1]).toBe(true);
  }
  const second = await capture();
  expect(second.map((image, i) => image === first[i])).toEqual(Array(10).fill(true));
});
