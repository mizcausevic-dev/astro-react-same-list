#!/usr/bin/env bash
# Builds all four outputs into dist/. Run from the repository root after `npm ci`.
set -euo pipefail
rm -rf dist
mkdir -p dist/react-static dist/react-client
./node_modules/.bin/astro build --outDir dist/astro
NODE_ENV=production node src/react-static.mjs > dist/react-static/index.html
cp src/react-client/index.html dist/react-client/index.html
./node_modules/.bin/bun build src/react-client.mjs --production --target=browser --outfile dist/react-client/app.js
