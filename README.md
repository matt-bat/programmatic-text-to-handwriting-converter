<h1 align="center">
  <a href="https://matt-bat.github.io/programmatic-text-to-handwriting-converter/"><img src="docs/media/readme-hero.png" width="100%" alt="Scribble Lab text-to-handwriting converter. A handwritten note reads ‘Meet me by the lake. Bring a sketchbook and a pencil.’"></a>
</h1>

<p align="center">
  <a href="https://matt-bat.github.io/programmatic-text-to-handwriting-converter/"><strong>Open the live demo</strong></a> &nbsp; · &nbsp;
  <a href="#create-handwriting">Quick&nbsp;guide</a> &nbsp; · &nbsp;
  <a href="#developer-quick-start">Run&nbsp;locally</a> &nbsp; · &nbsp;
  <a href="#contributing">Contribute</a>
</p>

**Scribble Lab** turns plain text and Markdown into cursive or print pages you can save as a PDF. Your text stays in your browser. It draws each stroke locally with JavaScript and Canvas. There’s no AI model, account or upload step.

<p align="center">
  <a href="https://github.com/matt-bat/programmatic-text-to-handwriting-converter/actions/workflows/ci.yml"><img alt="Continuous integration status" src="https://github.com/matt-bat/programmatic-text-to-handwriting-converter/actions/workflows/ci.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="PolyForm Noncommercial 1.0.0 license" src="https://img.shields.io/badge/license-PolyForm%20NC%201.0.0-445578"></a>
  <a href="https://ko-fi.com/matt0bat"><img alt="Support on Ko-fi" src="https://img.shields.io/badge/support-Ko--fi-e65a30"></a>
</p>

## One note, four ways

[![The words “A quiet morning by the water” in blue fountain pen on ruled paper, pencil on a grid, red marker on yellow paper and a worn monochrome scan.](docs/media/readme-samples.png)](docs/media/readme-samples.png)

Try typing **little hills, still water, strong coffee** in cursive. Look closely at the repeated letters. Each one bends a little differently, while neighboring letters share a slant and baseline. Choose **New sample** to try another writer, or keep the seed and settings to reproduce a page.

## Create handwriting

[![Scribble Lab at 95% readability with a typed trail journal on the left and the live cursive page on the right.](docs/screenshots/workspace-v7.png)](docs/screenshots/workspace-v7.png)

1. **[Open the app](https://matt-bat.github.io/programmatic-text-to-handwriting-converter/)** and paste text or import a `.txt`, `.md` or `.markdown` file. Documents can contain up to 50,000 graphemes.
2. **Choose Cursive or Print.** For a journal like the one above, start with Cursive, 95% Expected Readability and seed `43182`. Adjust letter size independently.
3. **Pick your materials.** Try a fountain pen on ruled paper, or add folds, coffee stains and a monochrome scan for an OCR test page.
4. **Choose a page size and export.** Preview Letter, A4, Legal, 5 × 7 card, business card or square pages. Select **Export PDF**, then **Save as PDF** in the print dialog.

Save a profile to reuse the settings without saving the source text.

<details>
<summary><strong>Explore the controls, mobile layout and multi-page preview</strong></summary>

[Watch the interface demo](docs/media/programmatic-handwriting-demo.gif) · [Mobile layout](docs/screenshots/scribble-lab-mobile.png)

| Hand motion | Paper and ink |
| --- | --- |
| ![Slant, pressure and motion controls](docs/screenshots/scribble-lab-motion-controls.png) | ![Material controls and page preview](docs/screenshots/scribble-lab-materials.png) |
| **Simulated wear and scanning** | **Multi-page documents** |
| ![Scan with stains, creases and edge damage](docs/screenshots/scribble-lab-scanned-damage.png) | ![Page navigation in a long document](docs/screenshots/scribble-lab-paged-preview.png) |

</details>

## How it works

The renderer starts with [public-domain Hershey vector letterforms](THIRD_PARTY_ASSETS.md). A seed sets the writer’s proportions, then the engine varies individual strokes, carries motion across letters and simulates ink transfer on paper. You can inspect the [rendering code](src/handwriting-engine.js) or [compare samples and benchmark long documents](docs/contributing/rendering-changes.md#compare-readability-and-benchmark-long-documents).

<details>
<summary><strong>Follow a page from text input to PDF</strong></summary>

1. **Read and normalize the input.** The app accepts typed text or a local text/Markdown file. Markdown is converted into handwriting-friendly headings, lists, links, quotations, tables, and code conventions. Text stays in the browser.
2. **Split text into human-readable characters.** A grapheme-aware segmenter keeps accented characters and combined Unicode symbols together, then a word-preserving layout engine wraps lines and paginates the document.
3. **Choose a vector glyph.** Each printable character is mapped to bundled public-domain Hershey stroke coordinates. Cursive and print use different vector constructions; the program does not call a system handwriting font.
4. **Create a seeded writer profile.** A small pseudo-random number generator derives consistent width, height, shear, rotation, motion, shape, and pressure tendencies from the selected seed and writing style.
5. **Vary each character instance.** A seed derived from the document seed, character, and position bends and shifts the glyph's stroke points. Two instances of the same letter keep the same underlying construction but do not have identical geometry.
6. **Carry motion forward.** Position, baseline drift, rotation, width, height, and pressure phase are blended from one glyph to the next. This correlated state makes nearby letters feel as though they came from one moving hand instead of receiving unrelated random jitter.
7. **Apply the physical controls.** Speed, shakiness, grip, wrist support, wrist angle, slant, spacing, and pressure become bounded coefficients for drift, shear, rotation, deformation, and stroke width. The Expected Readability control coordinates these values for users who do not want to tune them individually.
8. **Add cursive connections.** In cursive mode, nearby lowercase letters can receive seeded curved connectors that follow their actual stroke positions. Their frequency responds to the connection and speed controls. Print mode suppresses them.
9. **Simulate the writing material.** Every path is traversed segment by segment. Ballpoint, fountain pen, pencil, and marker settings change width, layers, spread, opacity, grain, nib direction, and ink continuity. Reservoir level can introduce deterministic thinning or skipped segments.
10. **Draw the paper and document damage.** Canvas 2D paints ruled, grid, plain, colored, ivory, bright, or recycled stock. Seeded layers can add fibers, crumpling, fold creases, water or coffee staining, soot, heat discoloration, and high-severity edge burn-through. Damage can sit above ink so degraded areas are genuinely harder to transcribe.
11. **Simulate transfer and scanning.** Line consistency controls intermittent pigment transfer. Optional scanned-document mode converts the result to monochrome and applies quality-dependent contrast, noise, and scanner streaks.
12. **Preview or export.** The preview is split into the same page stack used by export. Letter, A4, Legal, 5 × 7 cardstock, business-card, and square formats map to their physical print dimensions. PDF export takes one stable document snapshot, renders every page locally, and opens the browser print dialog.

There is no probabilistic model hidden inside these steps. The apparent naturalness comes from several small, bounded variations working together at different scales.

For a code-level walkthrough, read [How programmatic handwriting works](docs/articles/how-programmatic-handwriting-works.md).

</details>

## Developer quick start

Prerequisites: Node.js 20+, npm, Python 3.10+, and a current browser.

```bash
git clone https://github.com/matt-bat/programmatic-text-to-handwriting-converter.git
cd programmatic-text-to-handwriting-converter
npm ci
npm start
```

Open `http://127.0.0.1:4173`. The Python process is only a static-file server; the application itself is framework-free browser JavaScript with no build step, backend, API, database, account system, analytics, remote fonts, or environment variables.

Run deterministic unit and syntax checks with `npm run check`. The full Playwright workflow suite is available through `npm run test:browser` after installing its browser binaries.

## Validate the project

Run the syntax and deterministic unit checks:

```bash
npm run check
```

Run the complete browser workflow suite:

```bash
./node_modules/.bin/playwright install chromium firefox webkit
npm run test:browser
```

The browser suite covers Chromium, Firefox, and WebKit. It checks writing-style differences, seeded repeatability, repeated-letter variation, paper formats, randomized stain and fire damage, monochrome scan output, parameter sensitivity, Markdown import, 50,000-character pagination, PDF preparation, responsive layout, keyboard navigation, metadata privacy, local-only runtime behavior, and automated WCAG A and AA rules.

<details>
<summary><strong>Project map</strong></summary>

```text
index.html                   Application shell and accessible controls
src/app.js                   UI state, document preview, profiles, and PDF preparation
src/document-import.js       Text and Markdown validation and readable formatting
src/handwriting-engine.js    Deterministic pagination and physical stroke simulation
src/stroke-font.js           Bundled vector glyph parsing and measurement
src/assets/                  Public-domain stroke data and project graphics
src/profile-store.js         Bounded browser profile persistence
src/styles.css               Responsive print-room visual system
tests/                       Unit and cross-browser workflow tests
docs/architecture.md         Rendering, privacy, and compatibility design
docs/operations.md           Local operation and verification details
docs/contributing/           Focused guides for development, rendering, and documentation changes
docs/license-and-safety-rationale.md
                             Why the project uses a noncommercial license and a strict safety boundary
ROADMAP.md                   Current priorities and contribution ideas
```

</details>

## Contributing

Bug reports, accessibility improvements, tests, documentation, and identity-free rendering improvements are welcome. Features that ingest or imitate a real person’s handwriting or signature are outside the project scope and will not be accepted.

Start with [CONTRIBUTING.md](CONTRIBUTING.md), then use the focused [contributor guides](docs/contributing/README.md) for local development, rendering changes, and documentation work. The [roadmap](ROADMAP.md) lists useful areas to help. Read [SAFETY.md](SAFETY.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) before opening a pull request. Report sensitive security concerns through the private reporting instructions in [SECURITY.md](SECURITY.md).

For usage questions, examples, rendering experiments, and feature design, join [GitHub Discussions](https://github.com/matt-bat/programmatic-text-to-handwriting-converter/discussions). Use Issues for reproducible bugs and scoped implementation requests.

If Scribble Lab helps with your work, [support development on Ko-fi](https://ko-fi.com/matt0bat).

## Intent and safety

The application is intentionally identity-free. It does not accept handwriting samples, font files, images, signatures, author labels, or other material that could condition the generator on a real person. It does not provide tracing, writer matching, signature generation, or style extraction. Text and Markdown are processed locally in the browser, and saved profiles contain parameters only.

Please use Scribble Lab for synthetic document creation, education, accessibility work, design exploration, and privacy-conscious optical character recognition testing. Do not use it to impersonate a person, reproduce a signature, misrepresent authorship, or create deceptive documents. Read the complete [safety policy](SAFETY.md) before proposing a new input or identity-related feature.

## Privacy model

- Source text stays in the current browser page.
- Rendering occurs with local Canvas 2D code.
- Profiles use browser storage and contain generic parameters only.
- Export metadata records counts and generator settings, not source text. Commercial builds can include an offline-issued, signed build-provenance certificate in that companion JSON.
- The runtime makes no external network requests.
- No handwriting or identity reference can be uploaded.
- A restrictive browser security policy blocks remote scripts, connections, frames, and embedded objects.
- Character, raw text, file, and saved-profile bounds limit accidental or hostile memory use.

Generated PDF files contain the text you supplied. Store and share those files according to the sensitivity of that text.

## Commercial build provenance

The public build exports metadata marked `not-issued`. For a separately licensed commercial build, Matthew can issue a signed certificate that identifies the licensed build, licensee, licence ID, issue time, and permitted use. The certificate is embedded only in the companion JSON export, never in source text or a hidden network request. Use `node scripts/verify-provenance-certificate.mjs <metadata.json>` to verify a retained certificate.

This is tamper-evident provenance, not a technical lock or a guarantee that an altered, reprinted, or metadata-stripped PDF can be traced. The private signing key must remain outside the repository.

Corporate or commercial use is not granted by the public noncommercial license. More permissive commercial licences are available by separate agreement; contact Matthew Bateman through the project's [GitHub Discussions](https://github.com/matt-bat/programmatic-text-to-handwriting-converter/discussions) to discuss the intended use.

## Warranty, responsibility, and liability

Scribble Lab is provided as is, without warranties or guarantees about accuracy, legibility, fitness for a particular purpose, legal suitability, uninterrupted operation, or the acceptability of generated documents. You are responsible for the text you provide, the files you create, compliance with applicable laws and policies, and how generated material is stored, represented, and shared.

To the fullest extent allowed by law, Matthew Bateman and project contributors are not liable for loss, damage, claims, costs, or consequences arising from use, inability to use, misuse, modification, redistribution, or generated output. This is a plain-language summary. The warranty and liability terms in the [license](LICENSE) control, and legal enforceability can vary by jurisdiction.

## License and credit

Copyright © 2026 Matthew Bateman.

The current Scribble Lab source is available under the [PolyForm Noncommercial License 1.0.0](LICENSE). You may use, study, modify, and share it only for purposes permitted by that license. Commercial use, profit-seeking paid access or hosting, inclusion in a paid product or service, and use for anticipated business revenue or profit are outside the license grant. The standard license also identifies permitted uses for qualifying noncommercial organizations. Redistributed copies must preserve the license and every `Required Notice:` line in [NOTICE.md](NOTICE.md), including credit to Matthew Bateman.

This is a source-available license, not an OSI-approved open-source license. Copies already received under an earlier AGPL release remain governed by that earlier license. The new license applies to this revised version and later versions released under it.

Organizations that need corporate, commercial, hosted, training, or otherwise more permissive rights can contact Matthew Bateman through the project's [GitHub Discussions](https://github.com/matt-bat/programmatic-text-to-handwriting-converter/discussions) to discuss a separate licence. Availability is by agreement and does not change the terms of the public release.

Read [Why this project uses a restrictive license](docs/license-and-safety-rationale.md) for the plain-language reasoning behind the license and safety boundaries. The license text remains the controlling document.

The bundled Hershey coordinate data is public domain and documented separately in [THIRD_PARTY_ASSETS.md](THIRD_PARTY_ASSETS.md). See [NOTICE.md](NOTICE.md) for attribution and project identity details.
