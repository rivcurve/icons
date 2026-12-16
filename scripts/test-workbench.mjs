/** Runtime contracts for the catalog's isolated preview state and original SVG construction. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { createHoverPreview } from "../apps/site/lib/hover-preview.ts";
import { drawingNodes } from "../apps/site/lib/drawing-nodes.ts";

test("a sweep publishes only the last intentional hover and can be cleared on pin", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const preview = createHoverPreview();
  const events = [];
  const unsubscribe = preview.subscribe(() => events.push(preview.get()));
  for (const name of ["home", "search", "camera", "folder-open"]) {
    preview.point(name);
    t.mock.timers.tick(12);
  }
  assert.deepEqual(events, []);
  t.mock.timers.tick(100);
  assert.deepEqual(events, ["folder-open"]);
  preview.point("folder-open");
  t.mock.timers.tick(100);
  assert.deepEqual(events, ["folder-open"]);
  preview.point("compass");
  preview.clear();
  t.mock.timers.tick(100);
  assert.equal(preview.get(), null);
  assert.deepEqual(events, ["folder-open", null]);
  unsubscribe();
  preview.point("wallet");
  t.mock.timers.tick(100);
  assert.equal(preview.get(), "wallet");
  assert.deepEqual(events, ["folder-open", null]);
});

test("all catalog drawings have finite geometry cached by drawing identity", () => {
  const read = (name) => JSON.parse(readFileSync(new URL(`../generated/${name}.json`, import.meta.url), "utf8"));
  const refined = read("icons").categories.flatMap(({ icons }) => icons.map(icon => icon.shapes));
  const filled = Object.values(read("filled").icons);
  for (const shapes of [...refined, ...filled]) {
    const result = drawingNodes(shapes);
    assert.ok(result && result.nodes.length);
    assert.equal(result, drawingNodes(shapes));
    assert.ok([...result.nodes.flat(), ...result.handles.flat(2)].every(Number.isFinite));
  }
  const unsupported = [{ tag: "path", attrs: { d: "m 1 1 l 2 2" } }];
  assert.equal(drawingNodes(unsupported), null);
  assert.equal(drawingNodes(unsupported), null);
  console.log(`Construction verified for ${refined.length} Refined and ${filled.length} Filled drawings`);
});
