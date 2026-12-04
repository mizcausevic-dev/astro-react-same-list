#!/usr/bin/env bash
# Clean rebuild, then compare every output against the committed results.
set -euo pipefail
bash scripts/build.sh >/dev/null
node scripts/measure.mjs /tmp/measurements.json 2>/dev/null
node -e '
const a=require("/tmp/measurements.json"), b=require(process.cwd()+"/results/measurements.json");
let bad=0; for (const k of Object.keys(b)) { for (const f of ["raw","gzip","sha256"]) { if (b[k][f]!==undefined && a[k][f]!==b[k][f]) { console.error(`MISMATCH ${k} ${f}: got ${a[k][f]} expected ${b[k][f]}`); bad++; } } }
if (bad) process.exit(1); console.log("PASS: rebuild matches results/measurements.json (raw bytes, gzip bytes, SHA-256)");'
(cd dist && sha256sum -c ../results/SHA256SUMS)
node scripts/check-dom.mjs
bash scripts/sourcemap-check.sh
