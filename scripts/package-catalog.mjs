import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { componentName, iconModuleSlug } from "./react-export.mjs";

const readJson = (path) => JSON.parse(readFileSync(new URL("../" + path, import.meta.url), "utf8"));

export function packageCatalog() {
  const catalog = readJson("generated/icons.json");
  const filledData = readJson("generated/filled.json");
  assert.equal(catalog.schemaVersion, 2, "generated catalog schema");
  const refined = catalog.categories.flatMap(({ id: category, icons }) => icons.map((icon) => ({ ...icon, category })));
  const filled = refined.filter(({ name }) => Object.hasOwn(filledData.icons, name))
    .map((icon) => ({ ...icon, shapes: filledData.icons[icon.name] }));
  assert.equal(filled.length, Object.keys(filledData.icons).length, "Filled must have corresponding Refined IDs");

  const styles = [
    { name: "refined", attrs: catalog.svgAttrs, icons: refined },
    ...(filled.length ? [{ name: "filled", attrs: filledData.svgAttrs, icons: filled }] : []),
  ];
  const modules = styles.flatMap(({ name: style, icons }) => icons.map((icon) => ({
    ...icon, style, slug: iconModuleSlug(icon.name, style), component: componentName(icon.name, style),
  })));
  for (const property of ["slug", "component"]) {
    assert.equal(new Set(modules.map((entry) => entry[property])).size, modules.length,
      "Refined and Filled cannot collide on a React module or export: " + property);
  }
  return { catalog, styles, modules, refined, filled };
}
