// Site checks without a browser: every local asset exists, every internal
// anchor has a target, images have alt text, no broken HTML nesting.
// Usage: node check.js
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "public");
let bad = 0;
const fail = (m) => (bad++, console.log("FAIL", m));
const PAGES = ["index.html", "privacy/index.html", "delete-account/index.html", "404.html"];
const ROUTES = new Set(["/", "/privacy", "/delete-account", "/pay"]);

for (const page of PAGES) {
  if (!fs.existsSync(path.join(root, page))) {
    fail(`missing page ${page}`);
    continue;
  }
  const html = fs.readFileSync(path.join(root, page), "utf8");
  for (const m of html.matchAll(/(?:src|href)="(\/[^"#?]*)"/g)) {
    const p = m[1];
    if (ROUTES.has(p)) continue;
    if (!fs.existsSync(path.join(root, p))) fail(`${page}: missing file ${p}`);
  }
  const ids = new Set([...html.matchAll(/id="([^"]+)"/g)].map((m) => m[1]));
  for (const m of html.matchAll(/href="#([^"]+)"/g)) if (!ids.has(m[1])) fail(`${page}: anchor #${m[1]} has no target`);
  for (const m of html.matchAll(/<img\b[^>]*>/g)) if (!/\salt="/.test(m[0])) fail(`${page}: img without alt`);
  for (const tag of ["section", "div", "article", "details", "header", "nav", "footer", "ul", "ol", "table", "a", "main"]) {
    const open = (html.match(new RegExp(`<${tag}\\b`, "g")) || []).length;
    const close = (html.match(new RegExp(`</${tag}>`, "g")) || []).length;
    if (open !== close) fail(`${page}: <${tag}> open ${open} vs close ${close}`);
  }
  if (/\{\{[A-Z]+\}\}/.test(html)) fail(`${page}: unfilled template placeholder`);
}
const privacy = fs.readFileSync(path.join(root, "privacy/index.html"), "utf8");
for (const must of ["UPI ID", "Delete your account", "chopsy.support@gmail.com", "Digital Personal Data Protection Act"]) {
  if (!privacy.includes(must)) fail(`privacy page lost text: ${must}`);
}
for (const css of fs.readdirSync(path.join(root, "css"))) {
  const s = fs.readFileSync(path.join(root, "css", css), "utf8");
  for (const m of s.matchAll(/url\("(\/[^"]+)"\)/g)) if (!fs.existsSync(path.join(root, m[1]))) fail(`${css}: missing ${m[1]}`);
}
const kb = (f) => Math.round(fs.statSync(path.join(root, f)).size / 1024);
const total = (dir) => fs.readdirSync(path.join(root, dir), { recursive: true }).filter((f) => fs.statSync(path.join(root, dir, f)).isFile()).reduce((s, f) => s + kb(path.join(dir, f)), 0);
console.log(`index.html ${kb("index.html")} KB · images ${total("img")} KB · fonts ${total("fonts")} KB · css ${total("css")} KB`);
console.log(bad ? `${bad} problem(s)` : "all checks passed");
process.exit(bad ? 1 : 0);
