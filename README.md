# The same list in Astro and React, rendered three ways

Fixtures and measurements behind the Medium article
[The Same List in Astro and React, Rendered Three Ways](https://medium.com/@mizcausevic/0d97c4bcf65b).

One page shows a heading, a fixed timestamp and three list items. It is built four ways:

| Build or file | Raw bytes | Gzip bytes |
|---|---:|---:|
| Astro static HTML | 229 | 184 |
| React static HTML | 230 | 186 |
| React client HTML | 170 | 148 |
| React client app.js | 212,040 | 65,630 |
| React client total | 212,210 | 65,778 |
| Astro HTML plus button | 457 | 320 |

Each file is weighed on disk and compressed separately with `gzip -n -9`. The client total sums the HTML and the JavaScript.
Exact values and SHA-256 hashes are in [`results/measurements.json`](results/measurements.json) and [`results/SHA256SUMS`](results/SHA256SUMS).

## Versions

Pinned in `package-lock.json`: Astro 7.4.5, React and React DOM 19.3.1, Bun 1.4.5, jsdom 31.0.1.
Measured locally on Node.js 22.23.5, npm 10.9.9 and GNU gzip 1.12 on Linux x64.
The `verify` workflow rebuilds everything on Node.js 24.22.3 (ubuntu-24.04) and fails if any byte count or hash differs.

## Reproduce

```bash
npm ci
npm run build    # astro build, renderToStaticMarkup, bun build --production
npm run measure  # raw and gzip bytes per file
npm run verify   # clean rebuild + compare to results/ + DOM checks + source map check
```

## What the checks do

- `scripts/check-dom.mjs` (jsdom 31.0.1):
  - both static files parse in standards mode to the same document and contain no script elements;
  - the client bundle renders the same heading, timestamp and list into the empty mount element;
  - the button page has one inline `type="module"` script with no external source, and clicking toggles `aria-pressed`.
  jsdom does not run module scripts, so the bundle and the inline script are evaluated as classic scripts against the built HTML.
  The script also logs that the page as emitted does not toggle in jsdom.
- `scripts/sourcemap-check.sh`: a second client build with `--sourcemap=external` (Bun requires `--outdir` for external maps).
  The map lists `react-dom-client.production.js`, and after removing the trailing `//# debugId=` comment the bundle matches `app.js` byte for byte.

`renderToStaticMarkup` emits no doctype, so `src/react-static.mjs` prepends `<!DOCTYPE html>`.

## Preview

Built pages: https://mizcausevic-dev.github.io/astro-react-same-list/

Local preview: `npm run build && npx serve dist`

## License

MIT
