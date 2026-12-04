// Renders the same list in the browser, into the empty #root element of the HTML shell.
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
const items = ["Alpha", "Beta", "Gamma"];
createRoot(document.getElementById("root")).render(
  h("div", null,
    h("h1", null, "Items"),
    h("time", { dateTime: "2026-01-01T00:00:00Z" }, "January 1, 2026"),
    h("ul", null, items.map((i) => h("li", { key: i }, i)))));
