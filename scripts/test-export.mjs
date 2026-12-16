import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import data from "../generated/icons.json" with { type: "json" };

const output = new URL("../apps/site/out/", import.meta.url);
const read = (file) => readFileSync(new URL(file, output), "utf8");
const pages = new Map([["/", "home"], ["/docs/", "docs"]]);
for (const { icons } of data.categories) {
  for (const { name } of icons) pages.set(`/icons/${name}/`, `icon-${name}`);
}

const sitemap = read("robots.txt").match(/^Sitemap: (https:\/\/[^/]+)\/sitemap\.xml$/m);
assert.ok(sitemap, "robots.txt must reference the public sitemap");
const origin = sitemap[1];
const locations = [...read("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
assert.deepEqual(locations.sort(), [...pages.keys()].map((path) => origin + path).sort());

const titles = new Set();
const descriptions = new Set();
for (const [path, id] of pages) {
  const head = read(path.slice(1) + "index.html").split("</head>")[0];
  const href = origin + path;
  const file = "share/" + id + ".png";
  assert.ok(head.includes(`rel="canonical" href="${href}"`), "Check canonical: " + path);
  assert.ok(head.includes(`property="og:url" content="${href}"`), "Check URL: " + path);
  for (const prop of ["og:image", "twitter:image"]) {
    assert.ok(head.includes(`"${prop}" content="${origin}/${file}"`), "Check " + prop + ": " + path);
  }
  const title = head.match(/<title>([^<]+)<\/title>/)?.[1];
  const description = head.match(/name="description" content="([^"]+)"/)?.[1];
  assert.ok(title && !titles.has(title), "Missing or duplicate title: " + path);
  assert.ok(description && !descriptions.has(description), "Missing or duplicate description: " + path);
  titles.add(title);
  descriptions.add(description);
  assert.doesNotMatch(head, /name="robots" content="[^"]*noindex/);
  const png = readFileSync(new URL(file, output));
  assert.equal(png.subarray(0, 8).toString("hex"), "89504e470d0a1a0a", "Not a PNG: " + file);
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630], file);
}

for (const file of ["404.html", "icons/index.html"]) {
  const head = read(file).split("</head>")[0];
  assert.match(head, /name="robots" content="[^"]*noindex/);
  assert.doesNotMatch(head, /rel="canonical"/);
}
console.log(`${pages.size} canonical pages and static share cards · redirects and errors excluded`);
