// Builds the legal pages into public/<path>/index.html from src/legal/*.html
// using src/legal/layout.html. Adds ids to <h2> and a clickable contents list.
//   node build-legal.cjs
const fs = require("fs");
const path = require("path");

const dir = path.join(__dirname, "src", "legal");
const layout = fs.readFileSync(path.join(dir, "layout.html"), "utf8");

const pages = [
  {
    src: "privacy.html",
    path: "/privacy",
    title: "Privacy Policy",
    heading: 'Privacy <span class="grad-text">Policy</span>',
    tag: "Legal",
    desc: "How Chopsy collects, uses and protects your information.",
    lead: "What we collect, why, where it's stored, who can see it, and the choices you have.",
    toc: true,
  },
  {
    src: "delete-account.html",
    path: "/delete-account",
    title: "Delete your account",
    heading: 'Delete your <span class="grad-text">account</span>',
    tag: "Account",
    desc: "How to delete your Chopsy account and data.",
    lead: "Delete it in the app in seconds, or ask us by email. Here's exactly what is removed.",
    toc: false,
  },
];

const slug = (t) =>
  t.replace(/<[^>]+>/g, "").toLowerCase().replace(/^\d+\.\s*/, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

for (const p of pages) {
  let body = fs.readFileSync(path.join(dir, p.src), "utf8");
  const heads = [];
  body = body.replace(/<h2>([\s\S]*?)<\/h2>/g, (_, inner) => {
    const id = slug(inner);
    heads.push({ id, text: inner.replace(/<[^>]+>/g, "").replace(/^\d+\.\s*/, "") });
    return `<h2 id="${id}">${inner}</h2>`;
  });
  const toc = p.toc && heads.length
    ? `<nav class="toc" aria-label="Contents">${heads.map((h) => `<a href="#${h.id}">${h.text}</a>`).join("")}</nav>`
    : "";
  const html = layout
    .split("{{TITLE}}").join(p.title)
    .split("{{DESC}}").join(p.desc)
    .split("{{PATH}}").join(p.path)
    .split("{{TAG}}").join(p.tag)
    .split("{{HEADING}}").join(p.heading)
    .split("{{LEAD}}").join(p.lead)
    .split("{{TOC}}").join(toc)
    .split("{{BODY}}").join(body.trim());
  const outDir = path.join(__dirname, "public", p.path.slice(1));
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "index.html"), html);
  console.log(`built public${p.path}/index.html (${heads.length} sections)`);
}
