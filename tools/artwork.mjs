// Source drawings used by the HTML generator and the two Remotion films.
import { readFileSync } from "node:fs";

const svg = (name) =>
  readFileSync(
    new URL("../media/" + name + ".svg", import.meta.url),
    "utf8",
  ).trim();
const body = (markup) =>
  markup.slice(markup.indexOf("<defs>"), markup.lastIndexOf("</svg>"));

export const model = svg("catalyst");
export const garage = body(svg("garage"));
export const bench = body(svg("bench"));
export const coupe = body(svg("coupe")).replace(
  '<path d="M34 268H866" stroke="#717883" stroke-width="1.5"/>',
  "",
);

// Only the outer shell is visible when the part lies on the workbench.
// Reuse the paths from the interactive cutaway, excluding its moving internals.
export const part =
  model
    .slice(model.indexOf("<defs>"), model.indexOf(' <path id="core"'))
    .replace(
      / <linearGradient id="ceramic"[\s\S]*?(?= <linearGradient id="inner")/,
      "",
    )
    .replace(/ <pattern id="cells"[\s\S]*?(?= <path id="band")/, "") +
  `</defs>
<g transform="translate(12 269)">
  <use href="#tail-section"/><use href="#outlet"/><use href="#skin"/>
  <use href="#inlet"/><use href="#collar" x="149"/>
</g>`;
