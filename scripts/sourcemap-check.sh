#!/usr/bin/env bash
# Second client build with an external source map. Bun requires --outdir for external maps.
# After removing the trailing debug ID comment, the bundle must match dist/react-client/app.js byte for byte.
set -euo pipefail
tmp=$(mktemp -d)
./node_modules/.bin/bun build src/react-client.mjs --production --target=browser --sourcemap=external --outdir "$tmp" >/dev/null
node -e '
const fs=require("fs");const [js,map,ref]=process.argv.slice(1);
const a=fs.readFileSync(js,"utf8"), m=fs.readFileSync(ref,"utf8");
if(!/\n\/\/# debugId=[0-9A-Fa-f]+\n?$/.test(a)){console.error("FAIL: no debug ID comment");process.exit(1)}
const s=a.replace(/\n\/\/# debugId=[0-9A-Fa-f]+\n?$/,"");
const srcs=JSON.parse(fs.readFileSync(map,"utf8")).sources.filter(x=>x.includes("node_modules/")).map(x=>x.replace(/^.*node_modules\//,""));
console.log("react sources in map:",srcs.join(", "));
if(!srcs.some(x=>x.endsWith("react-dom-client.production.js"))){console.error("FAIL: react-dom-client.production.js missing");process.exit(1)}
if(s!==m){console.error("FAIL: bundle differs after removing debug ID");process.exit(1)}
console.log("PASS: bundle matches app.js byte for byte after removing the debug ID comment");
' "$tmp/react-client.js" "$tmp/react-client.js.map" dist/react-client/app.js
rm -rf "$tmp"
