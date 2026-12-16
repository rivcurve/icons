#!/usr/bin/env node
// Check actual npm tarballs, not just the generated workspace files.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { componentName } from "./react-export.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const readJson = (file) => JSON.parse(readFileSync(join(root, file), "utf8"));
const lines = (value) => value.trim().split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
const packageNames = ["@rivcurve/icons", "@rivcurve/react"];
const archiveName = (name, version) => name.slice(1).replace("/", "-") + "-" + version + ".tgz";

function verifyArchive(archive, { name, version, integrity }, expectedNames) {
  const sha512 = "sha512-" + createHash("sha512").update(readFileSync(archive)).digest("base64");
  assert.equal(sha512, integrity, "Archive integrity mismatch for " + name + "@" + version);

  // tar only lists or reads specific entries to stdout, never extracts them.
  const tar = (...args) => execFileSync("tar", args, { encoding: "utf8" });
  const files = lines(tar("-tf", archive));
  const read = (file) => tar("-xOf", archive, "package/" + file);
  const pkg = JSON.parse(read("package.json"));
  assert.equal(pkg.name, name);
  assert.equal(pkg.version, version);
  assert.equal(pkg.license, "MIT");
  assert.match(read("LICENSE"), /^MIT License/);

  let content;
  if (name === "@rivcurve/icons") {
    assert.equal(pkg.exports["./svg/*"], "./svg/*");
    assert.equal(pkg.exports["./metadata.json"], "./metadata.json");
    const metadata = JSON.parse(read("metadata.json"));
    assert.deepEqual(metadata.styles, ["refined"], "only Refined is packaged");
    assert.deepEqual(metadata.icons.map((icon) => icon.name).sort(), expectedNames, "SVG archive metadata");
    content = ["metadata.json", ...expectedNames.map((slug) => "svg/refined/" + slug + ".svg")];
  } else {
    assert.equal(pkg.type, "module");
    assert.equal(pkg.sideEffects, false);
    assert.deepEqual(pkg.exports["."], { types: "./dist/index.d.ts", default: "./dist/index.js" });
    assert.deepEqual(pkg.exports["./icons/*"], { types: "./dist/icons/*.d.ts", default: "./dist/icons/*.js" });
    const exports = expectedNames.map((slug) => 'export { ' + componentName(slug) + ' } from "./icons/' + slug + '.js";');
    assert.deepEqual(lines(read("dist/index.js")).sort(), exports.toSorted(), "React runtime barrel");
    assert.deepEqual(
      lines(read("dist/index.d.ts")).sort(),
      [...exports, 'export type { IconProps, RivcurveIcon } from "./types.js";'].sort(),
      "React types barrel",
    );
    content = ["dist/index.js", "dist/index.d.ts", "dist/create-icon.js", "dist/types.d.ts",
      ...expectedNames.flatMap((slug) => ["dist/icons/" + slug + ".js", "dist/icons/" + slug + ".d.ts"])];
  }
  const expectedFiles = ["LICENSE", "package.json", ...content].map((name) => "package/" + name);
  // npm can also include package documentation.
  assert.deepEqual(files.filter((file) => file !== "package/README.md").sort(), expectedFiles.sort(),
    name + ": missing or unexpected archive entries");
}

const args = process.argv.slice(2);
if (args.length === 2 && args[0] === "--published-dir") {
  const release = readJson("apps/site/lib/published-icons.json");
  for (const name of packageNames) {
    const version = release.version;
    verifyArchive(resolve(args[1], archiveName(name, version)), { name, version, integrity: release.integrity[name] },
      [...release.refined].sort());
  }
  console.log("Pinned npm release " + release.version + " · " + release.refined.length + " Refined in both archives");
} else {
  assert.equal(args.length, 0, "Usage: node scripts/test-archives.mjs [--published-dir <directory>]");
  const catalog = readJson("generated/icons.json");
  const names = catalog.categories.flatMap((category) => category.icons.map((icon) => icon.name)).sort();
  const directory = mkdtempSync(join(tmpdir(), "rivcurve-pack-"));
  try {
    const npmCli = process.env.npm_execpath;
    const packed = JSON.parse(execFileSync(npmCli ? process.execPath : "npm", [
      ...(npmCli ? [npmCli] : []), "pack", "--ignore-scripts", "--json", "--pack-destination", directory,
      "./packages/icons", "./packages/react",
    ], { cwd: root, encoding: "utf8" }));
    assert.deepEqual(packed.map((pkg) => pkg.name).sort(), packageNames);
    const versions = packed.map((pkg) => pkg.version);
    assert.equal(versions[0], versions[1], "candidate package versions must agree");
    for (const pkg of packed) {
      assert.equal(pkg.filename, archiveName(pkg.name, pkg.version));
      verifyArchive(join(directory, pkg.filename), pkg, names);
    }
    console.log("Local npm candidates (not published) · " + names.length + " Refined in both archives");
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}
