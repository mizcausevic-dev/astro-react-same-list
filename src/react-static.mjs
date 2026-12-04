// Renders the list to static HTML. renderToStaticMarkup emits no doctype, so one is prepended.
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
const items = ["Alpha", "Beta", "Gamma"];
const html = renderToStaticMarkup(
  h("html", { lang: "en" },
    h("head", null, h("meta", { charSet: "utf-8" }), h("title", null, "List")),
    h("body", null,
      h("h1", null, "Items"),
      h("time", { dateTime: "2026-01-01T00:00:00Z" }, "January 1, 2026"),
      h("ul", null, items.map((i) => h("li", { key: i }, i))))));
process.stdout.write("<!DOCTYPE html>" + html);
