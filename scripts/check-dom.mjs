// DOM checks with jsdom. jsdom does not run module scripts (type="module"),
// so the scripts below are evaluated as classic scripts against the built HTML.
import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";
let failed = 0;
const ok = (cond, msg) => { console.log(`${cond ? "PASS" : "FAIL"}: ${msg}`); if (!cond) failed++; };
const read = (p) => readFileSync(p, "utf8");
const astro = read("dist/astro/index.html"), rstatic = read("dist/react-static/index.html");
const doc = (html) => new JSDOM(html).window.document;
const a = doc(astro), r = doc(rstatic);
ok(a.compatMode === "CSS1Compat" && r.compatMode === "CSS1Compat", "both static files parse in standards mode (doctype present)");
ok(a.documentElement.outerHTML === r.documentElement.outerHTML, "Astro and React static files parse to the same document");
ok(a.querySelectorAll("script").length === 0 && r.querySelectorAll("script").length === 0, "both static files contain zero script elements");

// Client bundle: evaluate app.js as a classic script in the empty shell.
const shell = new JSDOM(read("dist/react-client/index.html"), { runScripts: "outside-only" });
ok(shell.window.document.getElementById("root").innerHTML === "", "client HTML ships an empty mount element");
shell.window.eval(read("dist/react-client/app.js"));
await new Promise((res) => setTimeout(res, 50));
const root = shell.window.document.getElementById("root");
ok([...root.querySelectorAll("li")].map((li) => li.textContent).join(",") === "Alpha,Beta,Gamma"
  && root.querySelector("h1")?.textContent === "Items"
  && root.querySelector("time")?.getAttribute("datetime") === "2026-01-01T00:00:00Z",
  "client bundle renders the same heading, timestamp and three list items");

// Button page: one inline module script, no external source.
const btnHtml = read("dist/astro/button/index.html");
const bdoc = doc(btnHtml);
const scripts = [...bdoc.querySelectorAll("script")];
ok(scripts.length === 1 && !scripts[0].src && scripts[0].type === "module", "button page has one inline type=module script and no external source");
const asEmitted = new JSDOM(btnHtml, { runScripts: "dangerously" });
asEmitted.window.document.getElementById("t").click();
console.log(`INFO: jsdom as emitted (module script not run): aria-pressed=${asEmitted.window.document.getElementById("t").getAttribute("aria-pressed")}`);
const classic = new JSDOM(btnHtml, { runScripts: "outside-only" });
classic.window.eval(scripts[0].textContent);
const btn = classic.window.document.getElementById("t");
btn.click(); const first = btn.getAttribute("aria-pressed");
btn.click(); const second = btn.getAttribute("aria-pressed");
ok(first === "true" && second === "false", "inline script run as a classic script: click toggles aria-pressed false -> true -> false");
process.exit(failed ? 1 : 0);
