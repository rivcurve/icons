import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { componentName } from "./react-export.mjs";
import { matchIcons } from "../apps/site/lib/icon-search.mjs";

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
