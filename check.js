// Site checks without a browser: every local asset exists, every internal
// anchor has a target, images have alt text, no broken HTML nesting.
// Usage: node check.js
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "public");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
let bad = 0;
const fail = (m) => (bad++, console.log("FAIL", m));

for (const m of html.matchAll(/(?:src|href)="(\/[^"#?]*)"/g)) {
  const p = m[1];
  if (["/privacy", "/delete-account", "/pay", "/"].includes(p)) continue; // served by the worker / root
  if (!fs.existsSync(path.join(root, p))) fail(`missing file ${p}`);
}
for (const css of fs.readdirSync(path.join(root, "css"))) {
  const s = fs.readFileSync(path.join(root, "css", css), "utf8");
  for (const m of s.matchAll(/url\("(\/[^"]+)"\)/g)) if (!fs.existsSync(path.join(root, m[1]))) fail(`${css}: missing ${m[1]}`);
}
const ids = new Set([...html.matchAll(/id="([^"]+)"/g)].map((m) => m[1]));
for (const m of html.matchAll(/href="#([^"]+)"/g)) if (!ids.has(m[1])) fail(`anchor #${m[1]} has no target`);
for (const m of html.matchAll(/<img\b[^>]*>/g)) if (!/\salt="/.test(m[0])) fail(`img without alt: ${m[0].slice(0, 80)}`);

// Tag balance for the block elements we use.
for (const tag of ["section", "div", "article", "details", "header", "nav", "footer", "ul", "a"]) {
  const open = (html.match(new RegExp(`<${tag}\\b`, "g")) || []).length;
  const close = (html.match(new RegExp(`</${tag}>`, "g")) || []).length;
  if (open !== close) fail(`<${tag}> open ${open} vs close ${close}`);
}
const kb = (f) => Math.round(fs.statSync(path.join(root, f)).size / 1024);
const total = (dir) => fs.readdirSync(path.join(root, dir), { recursive: true }).filter((f) => fs.statSync(path.join(root, dir, f)).isFile()).reduce((s, f) => s + kb(path.join(dir, f)), 0);
console.log(`index.html ${kb("index.html")} KB · images ${total("img")} KB · fonts ${total("fonts")} KB · css ${total("css")} KB`);
console.log(bad ? `${bad} problem(s)` : "all checks passed");
process.exit(bad ? 1 : 0);
