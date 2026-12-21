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

test('clear cursive paragraphs replay across seeds and readability levels', async ({ page }) => {
  await page.goto('/');
  const results = await page.evaluate(async () => {
    const { createHandwritingDocument } = await import('/src/handwriting-engine.js');
    const { deriveReadabilityAdjustments } = await import('/src/readability-control.js');
    const text = 'After the rain, we walked down the narrow lane to the little mill. Water slipped over the stones, and a pair of swallows circled the bridge.\n\nBy noon the clouds had lifted. We sat on the warm grass with coffee, bread and sweet cherries.';
    const canvas = document.createElement('canvas');
    return [[90, 716], [95, 43182], [100, 912]].map(([readability, seed]) => {
      const render = () => {
        const model = createHandwritingDocument(text, {
          seed, readability, writingStyle: 'cursive',
          ...deriveReadabilityAdjustments(readability, seed, 'cursive'),
        });
        model.renderPage(canvas, 0);
        return canvas.toDataURL();
      };
      return render() === render();
    });
  });
  expect(results).toEqual([true, true, true]);
});
