#!/usr/bin/env node
// Check actual npm tarballs, not just the generated workspace files.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { packageCatalog } from "./package-catalog.mjs";
import { componentName, iconModuleSlug } from "./react-export.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const readJson = (file) => JSON.parse(readFileSync(join(root, file), "utf8"));
const lines = (value) => value.trim().split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
const packageNames = ["@rivcurve/icons", "@rivcurve/react"];
const archiveName = (name, version) => name.slice(1).replace("/", "-") + "-" + version + ".tgz";
const verified = (name, version) => "Archive integrity mismatch for " + name + "@" + version;

function verifyArchive(archive, { name, version, integrity }, expected) {
  const sha512 = "sha512-" + createHash("sha512").update(readFileSync(archive)).digest("base64");
  assert.equal(sha512, integrity, verified(name, version));

  // tar only lists or reads specific entries to stdout, never extracts them.
  const tar = (...args) => execFileSync("tar", args, { encoding: "utf8" });
  const files = lines(tar("-tf", archive));
  const read = (file) => tar("-xOf", archive, "package/" + file);
  const pkg = JSON.parse(read("package.json"));
  assert.equal(pkg.name, name);
  assert.equal(pkg.version, version);
  assert.equal(pkg.license, "MIT");
  assert.match(read("LICENSE"), /^MIT License/);
  const publishedFilled = expected.filled ?? [];
  const styleNames = ["refined", ...(publishedFilled.length ? ["filled"] : [])];
  assert.equal(new Set(expected.refined).size, expected.refined.length);
  assert.equal(new Set(publishedFilled).size, publishedFilled.length);
  assert.ok(publishedFilled.every((name) => expected.refined.includes(name)));

  let content;
  if (name === "@rivcurve/icons") {
    assert.equal(pkg.exports["./svg/*"], "./svg/*");
    assert.equal(pkg.exports["./metadata.json"], "./metadata.json");
    const metadata = JSON.parse(read("metadata.json"));
    assert.equal(metadata.schemaVersion, 1);
    assert.deepEqual(metadata.styles, styleNames);
    assert.deepEqual(metadata.icons.map((icon) => icon.name).sort(), [...expected.refined].sort(), "Refined archive metadata");
    assert.deepEqual([...(metadata.filled ?? [])].sort(), [...publishedFilled].sort(), "Filled archive metadata");
    content = ["metadata.json", ...styleNames.flatMap((style) => expected[style].map((slug) => "svg/" + style + "/" + slug + ".svg"))];
  } else {
    assert.equal(pkg.type, "module");
    assert.equal(pkg.sideEffects, false);
    assert.deepEqual(pkg.exports["."], { types: "./dist/index.d.ts", default: "./dist/index.js" });
    assert.deepEqual(pkg.exports["./icons/*"], { types: "./dist/icons/*.d.ts", default: "./dist/icons/*.js" });
    const modules = styleNames.flatMap((style) => expected[style].map((name) => ({
      slug: iconModuleSlug(name, style), component: componentName(name, style),
    })));
    const exports = modules.map(({ slug, component }) => 'export { ' + component + ' } from "./icons/' + slug + '.js";');
    assert.deepEqual(lines(read("dist/index.js")).sort(), exports.toSorted(), "React runtime barrel");
    const typeNames = publishedFilled.length ? "IconProps, FilledIconProps, RivcurveIcon, RivcurveFilledIcon" : "IconProps, RivcurveIcon";
    assert.deepEqual(
      lines(read("dist/index.d.ts")).sort(),
      [...exports, 'export type { ' + typeNames + ' } from "./types.js";'].sort(),
      "React types barrel",
    );
    content = ["dist/index.js", "dist/index.d.ts", "dist/create-icon.js", "dist/types.d.ts",
      ...modules.flatMap(({ slug }) => ["dist/icons/" + slug + ".js", "dist/icons/" + slug + ".d.ts"])];
  }
  const expectedFiles = ["LICENSE", "package.json", "README.md", ...content].map((name) => "package/" + name);
  assert.deepEqual(files.sort(), expectedFiles.sort(), name + ": missing or unexpected archive entries");
}

function verifyCandidates(directory, packed) {
  const { refined, filled } = packageCatalog();
  const expected = { refined: refined.map(({ name }) => name), filled: filled.map(({ name }) => name) };
  assert.deepEqual(packed.map((pkg) => pkg.name).sort(), packageNames);
  assert.equal(packed[0].version, packed[1].version, "candidate package versions must agree");
  for (const pkg of packed) {
    const module = pkg.name.split("/")[1];
    assert.equal(pkg.version, readJson("packages/" + module + "/package.json").version);
    assert.equal(pkg.filename, archiveName(pkg.name, pkg.version));
    verifyArchive(join(directory, pkg.filename), pkg, expected);
  }
  console.log("Local npm candidates (not published) · " + refined.length + " Refined + " + filled.length + " Filled in both archives");
}

const args = process.argv.slice(2);
if (args.length === 2 && args[0] === "--published-dir") {
  const release = readJson("apps/site/lib/published-icons.json");
  for (const name of packageNames) {
    const version = release.version;
    verifyArchive(resolve(args[1], archiveName(name, version)), { name, version, integrity: release.integrity[name] }, release);
  }
  console.log("Pinned npm release " + release.version + " · " + release.refined.length + " Refined + " + (release.filled?.length ?? 0) + " Filled in both archives");
} else if (args.length === 2 && args[0] === "--candidate-dir") {
  const directory = resolve(args[1]);
  verifyCandidates(directory, JSON.parse(readFileSync(join(directory, "pack.json"), "utf8")));
} else {
  assert.equal(args.length, 0, "Usage: node scripts/test-archives.mjs [--published-dir|--candidate-dir <directory>]");
  const directory = mkdtempSync(join(tmpdir(), "rivcurve-pack-"));
  try {
    const npmCli = process.env.npm_execpath;
    const packed = JSON.parse(execFileSync(npmCli ? process.execPath : "npm", [
      ...(npmCli ? [npmCli] : []), "pack", "--ignore-scripts", "--json", "--pack-destination", directory,
      "./packages/icons", "./packages/react",
    ], { cwd: root, encoding: "utf8" }));
    verifyCandidates(directory, packed);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}
