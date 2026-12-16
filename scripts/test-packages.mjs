#!/usr/bin/env node
// SVG/React parity and accessibility for every generated icon and style.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { packageCatalog } from "./package-catalog.mjs";
import { reactExample } from "./react-export.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const metadata = JSON.parse(readFileSync(join(root, "packages/icons/metadata.json"), "utf8"));
const react = await import(pathToFileURL(join(root, "packages/react/dist/index.js")).href);
const { refined, filled, styles, modules } = packageCatalog();

const attrsOf = (markup) => Object.fromEntries([...markup.matchAll(/([a-zA-Z-]+)="([^"]*)"/g)]
  .map(([, name, value]) => [name, value]));
const rootAttrs = (markup) => attrsOf(markup.match(/^<svg [^>]+>/)[0]);
const shapesOf = (svg) => [...svg.matchAll(/<(path|circle|ellipse|rect|line|polyline|polygon) ([^>]*?)\/?>/g)]
  .map(([, tag, attrs]) => [tag, attrsOf(attrs)]);

assert.equal(metadata.schemaVersion, 1, "keep the existing metadata schema version");
assert.deepEqual(metadata.styles, styles.map(({ name }) => name));
assert.deepEqual(metadata.icons, refined.map(({ name, category, keywords }) => ({ name, category, keywords })));
assert.deepEqual(metadata.filled, filled.map(({ name }) => name));
assert.deepEqual(readdirSync(join(root, "packages/icons/svg")).sort(), [...metadata.styles].sort());
for (const { name, icons } of styles) {
  assert.deepEqual(readdirSync(join(root, "packages/icons/svg", name)).sort(),
    icons.map(({ name }) => name + ".svg").sort(), "exact SVG package paths for " + name);
}
assert.deepEqual(readdirSync(join(root, "packages/react/dist/icons")).sort(),
  modules.flatMap(({ slug }) => [slug + ".js", slug + ".d.ts"]).sort(), "exact React module and declaration paths");
assert.deepEqual(Object.keys(react).sort(), modules.map(({ component }) => component).sort());

for (const { name, category, style, slug, component } of modules) {
  const Icon = react[component];
  const deep = await import(pathToFileURL(join(root, "packages/react/dist/icons", slug + ".js")).href);
  assert.equal(deep[component], Icon, slug + ": deep import is the public component");
  const svgFile = readFileSync(join(root, "packages/icons/svg", style, name + ".svg"), "utf8");
  const source = readFileSync(join(root, "icons", style, category, name + ".svg"), "utf8");
  const expectedShapes = shapesOf(source);
  assert.deepEqual(shapesOf(svgFile), expectedShapes, slug + ": SVG package geometry");
  const { width, height, ...paint } = rootAttrs(svgFile);
  assert.equal(width, "24"); assert.equal(height, "24");
  assert.deepEqual(paint, rootAttrs(source), slug + ": SVG package paint");

  for (const size of [16, 20, 24]) {
    const example = reactExample(name, size, style);
    assert.ok(example.startsWith("import { " + component + " } from '@rivcurve/react';"), slug + ": snippet import");
    assert.ok(example.includes("<" + component + " size={" + size + "} />"), slug + ": snippet size");
    const markup = renderToStaticMarkup(createElement(Icon, { size }));
    assert.deepEqual(shapesOf(markup), expectedShapes, slug + ": React geometry differs from SVG");
    const { width, height, "aria-hidden": hidden, ...reactPaint } = rootAttrs(markup);
    assert.equal(width, String(size)); assert.equal(height, String(size));
    assert.equal(hidden, "true", slug + ": decorative default");
    assert.deepEqual(reactPaint, paint, slug + ": React and SVG paint");
  }

  const named = rootAttrs(renderToStaticMarkup(createElement(Icon, { "aria-label": name })));
  assert.equal(named.role, "img", slug + ": semantic role");
  assert.equal(named["aria-label"], name);
  assert.equal(named["aria-hidden"], undefined);
}

for (const [Icon, style] of [[react.DownloadIcon, "refined"], [react.WalletFilledIcon, "filled"]]) {
  const label = style + " icon";
  const titled = renderToStaticMarkup(createElement(Icon, { title: label }));
  assert.match(titled, /<title>/);
  assert.ok(titled.includes("<title>" + label + "</title>"));
  assert.equal(rootAttrs(titled).role, "img");
  assert.equal(rootAttrs(titled)["aria-hidden"], undefined);
  const custom = rootAttrs(renderToStaticMarkup(createElement(Icon, {
    size: 16, color: "red", strokeWidth: 1.5, className: "x", "data-test": "y", "aria-labelledby": "label",
  })));
  assert.equal(custom.width, "16"); assert.equal(custom.height, "16");
  assert.equal(custom.class, "x"); assert.equal(custom["data-test"], "y");
  assert.equal(custom.role, "img"); assert.equal(custom["aria-labelledby"], "label");
  assert.equal(custom["aria-hidden"], undefined);
  if (style === "filled") {
    assert.equal(custom.fill, "red");
    assert.equal(custom["fill-rule"], "evenodd");
    assert.equal(custom.stroke, undefined);
    assert.equal(custom["stroke-width"], undefined);
  } else {
    assert.equal(custom.fill, "none");
    assert.equal(custom.stroke, "red");
    assert.equal(custom["stroke-width"], "1.5");
  }
}

console.log(refined.length + " Refined + " + filled.length
  + " Filled · SVG/React paint and geometry, deep imports, props and accessibility match");
