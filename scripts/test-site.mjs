import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { publishedIconVersion, publishedReactExample } from "../apps/site/lib/published-icons.mjs";

const site = fileURLToPath(new URL("../apps/site/", import.meta.url));
const ts = createRequire(join(site, "package.json"))("typescript");
const read = (name) => readFileSync(join(site, name), "utf8");

const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
for (const pkg of ["@rivcurve/icons", "@rivcurve/react"]) {
  assert.ok(readme.includes(`npm install ${pkg}@${publishedIconVersion}`), `Check the README install command for ${pkg}`);
}
const quickStart = publishedReactExample("folder-open", "refined", 20);
assert.ok(quickStart && readme.includes(quickStart), "README and the published FolderOpenIcon example must agree");

const sources = JSON.parse(read("components/arc/registry-sources.json"));
assert.match(read("public/notices/arc-ui.txt"), /MIT License/i);
for (const [name, source] of Object.entries(sources)) {
  assert.match(name, /^[a-z][a-z0-9-]*$/);
  assert.equal(source.url, `https://uiarc.dev/r/${name}.json`);
  assert.match(source.sha256, /^[a-f0-9]{64}$/);
}
const components = readdirSync(join(site, "components/arc"), { withFileTypes: true })
  .filter((item) => item.isDirectory() && item.name !== "lib").map((item) => item.name);
assert.deepEqual(components.sort(), Object.keys(sources).filter((name) => name !== "arc-motion-tokens").sort());
for (const name of components) assert.ok(read(`components/arc/${name}/${name}.tsx`).trim());

// Check actual JSX, not snippets in strings. Link, SVG, headings, layout and
// read-only examples deliberately keep their native semantics. A visual control
// should live in Arc, not masquerade as a button on a styled span.
const direct = new Set(["button", "dialog", "input", "select", "textarea", "details", "summary"]);
const roles = new Set(["button", "checkbox", "combobox", "dialog", "listbox", "radio", "searchbox", "slider", "switch", "tab"]);
const problems = [];
function check(source, filename) {
  const tree = ts.createSourceFile(filename, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const visit = (node) => {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const name = node.tagName.getText(tree).replace(/^motion\./, "");
      const customRole = node.attributes.properties.some((entry) =>
        ts.isJsxAttribute(entry) && entry.name.getText(tree) === "role"
        && entry.initializer && ts.isStringLiteral(entry.initializer) && roles.has(entry.initializer.text));
      if (direct.has(name) || (/^[a-z]/.test(name) && customRole)) {
        const { line } = tree.getLineAndCharacterOfPosition(node.getStart(tree));
        problems.push(`${filename}:${line + 1} <${name}>`);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(tree);
}
for (const folder of ["app", "components"]) {
  const root = join(site, folder);
  for (const path of readdirSync(root, { recursive: true })) {
    const filename = relative(site, join(root, path)).replaceAll("\\", "/");
    if (!/\.[tj]sx$/.test(filename) || filename.startsWith("components/arc/")) continue;
    check(read(filename), filename);
  }
}
assert.deepEqual(problems, [], "Use an existing Arc component or document a missing semantic equivalent: " + problems.join(", "));
console.log(`${components.length} Arc UI components + shared motion registry references · no unwrapped JSX controls`);
