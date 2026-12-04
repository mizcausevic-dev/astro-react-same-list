// Weighs each built file on disk: raw bytes, and gzip -n -9 bytes compressed separately.
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
const files = {
  "Astro static HTML": "dist/astro/index.html",
  "React static HTML": "dist/react-static/index.html",
  "React client HTML": "dist/react-client/index.html",
  "React client app.js": "dist/react-client/app.js",
  "Astro HTML plus button": "dist/astro/button/index.html",
};
const rows = {};
for (const [label, path] of Object.entries(files)) {
  const buf = readFileSync(path);
  const gz = execFileSync("gzip", ["-n", "-9c"], { input: buf, maxBuffer: 1 << 26 }).length;
  rows[label] = { path, raw: buf.length, gzip: gz, sha256: createHash("sha256").update(buf).digest("hex") };
}
const c = ["React client HTML", "React client app.js"];
rows["React client total"] = { raw: rows[c[0]].raw + rows[c[1]].raw, gzip: rows[c[0]].gzip + rows[c[1]].gzip };
const out = process.argv[2];
const json = JSON.stringify(rows, null, 2) + "\n";
if (out) writeFileSync(out, json); else process.stdout.write(json);
const order = ["Astro static HTML", "React static HTML", "React client HTML", "React client app.js", "React client total", "Astro HTML plus button"];
console.error("| Build or file | Raw bytes | Gzip bytes |\n|---|---:|---:|");
for (const k of order) console.error(`| ${k} | ${rows[k].raw.toLocaleString("en-US")} | ${rows[k].gzip.toLocaleString("en-US")} |`);
