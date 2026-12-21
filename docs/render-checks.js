import { createHandwritingDocument } from '../src/handwriting-engine.js';
import { deriveReadabilityAdjustments } from '../src/readability-control.js';

const sample = 'minimum mill noon · better letters\nrn m · cl d · li il · oo ee · vv w\nthe quick brown fox joins the queue';
document.querySelector('#sample').textContent = sample.replaceAll('\n', ' / ');

for (const [level, seed] of [[25, 218], [65, 43182], [90, 912], [95, 716], [100, 912]]) {
  const heading = document.createElement('h2');
  heading.textContent = 'Readability ' + level + '% · seed ' + seed;
  const row = document.createElement('section');
  document.querySelector('main').append(heading, row);
  for (const writingStyle of ['cursive', 'print']) {
    const model = createHandwritingDocument(sample, {
      seed, writingStyle, readability: level,
      ...deriveReadabilityAdjustments(level, seed, writingStyle),
    });
    const page = document.createElement('canvas');
    model.renderPage(page, 0);
    const figure = document.createElement('figure');
    const caption = document.createElement('figcaption');
    caption.textContent = writingStyle;
    const crop = document.createElement('canvas');
    crop.width = page.width;
    crop.height = 360;
    crop.getContext('2d').drawImage(page, 0, 0);
    figure.append(caption, crop);
    row.append(figure);
  }
}

const button = document.querySelector('#run');
const report = document.querySelector('#report');
function median(values) {
  return values.sort((a, b) => a - b)[2].toFixed(1);
}

button.addEventListener('click', async () => {
  button.disabled = true;
  report.textContent = navigator.userAgent + '\nGraphemes | Pages | Layout ms | First / middle / last ms';
  try {
    const canvas = document.createElement('canvas');
    const profile = { seed: 43182, writingStyle: 'cursive', pageSize: 'letter' };
    for (const length of [1000, 10000, 50000]) {
      const phrase = 'A quiet river bends around the hill. ';
      const text = phrase.repeat(Math.ceil(length / phrase.length)).slice(0, length);
      const times = [[], [], [], []];
      let pages;
      for (let run = 0; run <= 5; run++) {
        await new Promise(resolve => requestAnimationFrame(resolve));
        const start = performance.now();
        const model = createHandwritingDocument(text, profile);
        if (run) times[0].push(performance.now() - start);
        pages = model.pageCount;
        for (const [i, index] of [0, Math.floor(pages / 2), pages - 1].entries()) {
          const before = performance.now();
          model.renderPage(canvas, index);
          // Force deferred drawing to finish before stopping the clock.
          canvas.getContext('2d').getImageData(0, 0, 1, 1);
          if (run) times[i + 1].push(performance.now() - before);
        }
      }
      report.textContent += '\n' + [length, pages, median(times[0]), times.slice(1).map(median).join(' / ')].join(' | ');
    }
  } catch (error) {
    report.textContent += '\nBenchmark failed: ' + error.message;
  } finally {
    button.disabled = false;
  }
});
