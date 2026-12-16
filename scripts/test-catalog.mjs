import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { componentName } from "./react-export.mjs";
import { matchIcons, suggestIcons } from "../apps/site/lib/icon-search.mjs";
import release from "../apps/site/lib/published-icons.json" with { type: "json" };
import {
  isPublishedReactIcon, publishedIconCount, publishedIconVersion, publishedReactExample,
} from "../apps/site/lib/published-icons.mjs";

const catalog = JSON.parse(readFileSync(new URL("../generated/icons.json", import.meta.url)));
const icons = catalog.categories.flatMap(({ id, icons }) => icons.map((icon) => ({ ...icon, category: id })));

for (const { name, category } of icons) {
  for (const query of [name, name.replaceAll("-", " "), name + ".svg", componentName(name)]) {
    assert.equal(matchIcons(icons, query, category)[0]?.name, name, query);
    assert.equal(matchIcons(icons, query)[0]?.name, name, query);
  }
}
assert.deepEqual(matchIcons(icons, "  "), icons);
assert.deepEqual(matchIcons(icons, "no-such-icon"), []);
assert.deepEqual(matchIcons(icons, "folder", "people"), []);
assert.equal(matchIcons(icons, "  GIT_pull-Request ")[0].name, "git-pull-request");
assert.equal(matchIcons(icons, "gear")[0].name, "settings");
assert.equal(matchIcons(icons, "OPEN folder")[0].name, "folder-open");
console.log(`${icons.length} searchable IDs · names, filenames, React components and categories OK`);


for (const query of [
  "FOLDEROPENICON",
  "folderopenicon",
  "<FolderOpenIcon />",
  "<FolderOpenIcon size={20} aria-label='Files' />",
  "import { FolderOpenIcon } from '@rivcurve/react';",
  'import { FolderOpenIcon as Open } from "@rivcurve/react"',
  "svg/refined/folder-open.svg",
  "C:\\assets\\folder-open.svg",
]) assert.equal(matchIcons(icons, query)[0]?.name, "folder-open", query);

for (const [query, name] of [
  ["foder open", "folder-open"],
  ["calender", "calendar"],
  ["cheveron down", "chevron-down"],
  ["shild check", "shield-check"],
  ["currnecy exchange", "currency-exchange"],
  ["filtre", "filter"],
]) {
  assert.deepEqual(matchIcons(icons, query), [], query);
  assert.equal(suggestIcons(icons, query)[0]?.name, name, query);
}
assert.ok(suggestIcons(icons, "calender").length <= 3);
assert.deepEqual(suggestIcons(icons, "foder open", "people"), []);
assert.deepEqual(suggestIcons(icons, "fo", "files-data"), []);
assert.deepEqual(suggestIcons(icons, "foder opne"), []);
assert.deepEqual(suggestIcons(icons, "calendar"), []);
assert.deepEqual(suggestIcons(icons, "absolutely unlikely"), []);
console.log("Pasted imports, JSX, file paths and case-folded symbols · explicit single-edit alternatives");

assert.equal(publishedIconVersion, "0.1.0");
assert.equal(publishedIconCount, 108);
assert.equal(release.refined.length, publishedIconCount);
assert.deepEqual(release.refined, [...release.refined].sort());
assert.match(release.gitHead, /^[0-9a-f]{40}$/);
for (const pkg of ["@rivcurve/icons", "@rivcurve/react"]) {
  assert.match(release.integrity[pkg], /^sha512-[A-Za-z0-9+/]{86}==$/);
}

const names = new Set(icons.map(({ name }) => name));
for (const name of release.refined) {
  assert.ok(names.has(name), `published Refined icon missing from catalog: ${name}`);
  assert.equal(isPublishedReactIcon(name, "refined"), true);
  for (const size of [16, 20, 24]) {
    const example = publishedReactExample(name, "refined", size);
    const component = componentName(name);
    assert.ok(example.includes(`import { ${component} } from '@rivcurve/react';`), name);
    assert.ok(example.includes(`<${component} size={${size}} />`), name);
  }
}
const newName = "unpublished-regression-probe";
assert.ok(!names.has(newName), "the fixture must not collide with a real catalog ID");
const futureCatalog = [...icons, { name: newName, category: "navigation", keywords: [] }];
assert.equal(matchIcons(futureCatalog, newName)[0]?.name, newName, "new icons are searchable before release");
const publishedNames = new Set(release.refined);
for (const { name } of futureCatalog) {
  assert.equal(isPublishedReactIcon(name, "filled"), false);
  assert.equal(publishedReactExample(name, "filled", 24), undefined);
  if (!publishedNames.has(name)) {
    assert.equal(isPublishedReactIcon(name, "refined"), false);
    assert.equal(publishedReactExample(name, "refined", 24), undefined);
  }
}
console.log("108 published Refined IDs match the catalog · Filled and preview-only IDs cannot emit npm imports");
