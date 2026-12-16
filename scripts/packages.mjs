#!/usr/bin/env node
// Generate the publishable SVG and React packages from the validated Refined and Filled catalogs.
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { packageCatalog } from "./package-catalog.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const { catalog, styles, modules, refined, filled } = packageCatalog();

const escape = (value) => String(value).replace(/[&"<>]/g, (char) => (
  { "&": "&amp;", '"': "&quot;", "<": "&lt;", ">": "&gt;" }[char]
));
const attrs = (record) => Object.entries(record).map(([key, value]) => key + '="' + escape(value) + '"').join(" ");

function write(file, content) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
}

function reset(dir) {
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
}

function copyLicense(pkg) {
  cpSync(join(root, "LICENSE"), join(pkg, "LICENSE"));
}

// @rivcurve/icons: plain SVG files and additive manifest metadata.
function buildSvgPackage() {
  const pkg = join(root, "packages", "icons");
  reset(join(pkg, "svg"));
  for (const { name: style, attrs: styleAttrs, icons } of styles) {
    const rootAttrs = { xmlns: "http://www.w3.org/2000/svg", width: 24, height: 24, ...styleAttrs };
    for (const icon of icons) {
      const shapes = icon.shapes.map(({ tag, attrs: shape }) => "  <" + tag + " " + attrs(shape) + "/>").join("\n");
      write(join(pkg, "svg", style, icon.name + ".svg"), "<svg " + attrs(rootAttrs) + ">\n" + shapes + "\n</svg>\n");
    }
  }
  const metadata = {
    schemaVersion: 1,
    styles: styles.map(({ name }) => name),
    categories: catalog.categories.map(({ id, label }) => ({ id, label })),
    icons: refined.map(({ name, category, keywords }) => ({ name, category, keywords })),
    filled: filled.map(({ name }) => name),
  };
  write(join(pkg, "metadata.json"), JSON.stringify(metadata, null, 2) + "\n");
  copyLicense(pkg);
}

// @rivcurve/react: one pure ES module per icon and style.
const reactProp = (key) => key.replace(/-([a-z])/g, (_, char) => char.toUpperCase());

const createIconSource = [
  'import { createElement, forwardRef } from "react";',
  "",
  "const base = { xmlns: \"http://www.w3.org/2000/svg\", viewBox: \"0 0 24 24\" };",
  "",
  "function makeIcon(displayName, shapes, filled) {",
  "  const Icon = forwardRef(function Icon(",
  '    { size = 24, color = "currentColor", strokeWidth = 2, title, children, ...rest },',
  "    ref,",
  "  ) {",
  '    const labelled = title != null || rest["aria-label"] != null || rest["aria-labelledby"] != null;',
  "    const drawing = filled",
  '      ? { fill: color, fillRule: "evenodd" }',
  '      : { fill: "none", stroke: color, strokeWidth, strokeLinecap: "round", strokeLinejoin: "round" };',
  '    return createElement("svg",',
  "      {",
  "        ...base, ...drawing, width: size, height: size,",
  '        "aria-hidden": labelled ? undefined : "true",',
  '        role: labelled ? "img" : undefined,',
  "        ...rest, ref,",
  "      },",
  '      title != null ? createElement("title", null, title) : null,',
  "      ...shapes.map(([tag, attrs], key) => createElement(tag, { key, ...attrs })),",
  "      children,",
  "    );",
  "  });",
  "  Icon.displayName = displayName;",
  "  return Icon;",
  "}",
  "",
  "export function createIcon(displayName, shapes) {",
  "  return makeIcon(displayName, shapes, false);",
  "}",
  "",
  "export function createFilledIcon(displayName, shapes) {",
  "  return makeIcon(displayName, shapes, true);",
  "}",
  "",
].join("\n");

const typesSource = [
  'import type { ForwardRefExoticComponent, ReactNode, RefAttributes, SVGProps } from "react";',
  "",
  'export interface IconProps extends Omit<SVGProps<SVGSVGElement>, "ref" | "children"> {',
  "  /** Width and height. Defaults to 24. */",
  "  size?: number | string;",
  "  /** Drawing color. Defaults to currentColor. */",
  "  color?: string;",
  "  /** Stroke width in 24-unit grid space. Defaults to 2. */",
  "  strokeWidth?: number | string;",
  "  /** Accessible name. Without an accessible name the icon is hidden from assistive technology. */",
  "  title?: string;",
  "  children?: ReactNode;",
  "}",
  "",
  'export type FilledIconProps = Omit<IconProps, "strokeWidth">;',
  "export type RivcurveIcon = ForwardRefExoticComponent<IconProps & RefAttributes<SVGSVGElement>>;",
  "export type RivcurveFilledIcon = ForwardRefExoticComponent<FilledIconProps & RefAttributes<SVGSVGElement>>;",
  "",
].join("\n");

function buildReactPackage() {
  const pkg = join(root, "packages", "react");
  const dist = join(pkg, "dist");
  reset(dist);
  write(join(dist, "create-icon.js"), createIconSource);
  write(join(dist, "types.d.ts"), typesSource);

  const barrel = [];
  for (const icon of modules) {
    const factory = icon.style === "filled" ? "createFilledIcon" : "createIcon";
    const type = icon.style === "filled" ? "RivcurveFilledIcon" : "RivcurveIcon";
    const shapes = icon.shapes.map(({ tag, attrs: shape }) => [
      tag, Object.fromEntries(Object.entries(shape).map(([key, value]) => [reactProp(key), value])),
    ]);
    write(join(dist, "icons", icon.slug + ".js"),
      "import { " + factory + ' } from "../create-icon.js";\n\n'
      + "export const " + icon.component + " = /* @__PURE__ */ " + factory
      + "(" + JSON.stringify(icon.component) + ", " + JSON.stringify(shapes) + ");\n");
    write(join(dist, "icons", icon.slug + ".d.ts"),
      "import type { " + type + ' } from "../types.js";\n\n'
      + "export declare const " + icon.component + ": " + type + ";\n");
    barrel.push("export { " + icon.component + ' } from "./icons/' + icon.slug + '.js";');
  }
  const typeExports = 'export type { IconProps, FilledIconProps, RivcurveIcon, RivcurveFilledIcon } from "./types.js";\n';
  write(join(dist, "index.js"), barrel.join("\n") + "\n");
  write(join(dist, "index.d.ts"), typeExports + barrel.join("\n") + "\n");
  copyLicense(pkg);
}

buildSvgPackage();
buildReactPackage();
console.log(refined.length + " Refined + " + filled.length + " Filled · both npm packages generated");
