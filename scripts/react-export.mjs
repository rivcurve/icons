// Keep catalog snippets, module filenames and both React entry points in sync.
export function iconModuleSlug(name, style = "refined") {
  return style === "filled" ? name + "-filled" : name;
}

/** @param {string} name @param {"refined" | "filled"} [style] */
export function componentName(name, style = "refined") {
  return iconModuleSlug(name, style).split("-").map((part) => part[0].toUpperCase() + part.slice(1)).join("") + "Icon";
}

/** @param {string} name @param {number} size @param {"refined" | "filled"} [style] */
export function reactExample(name, size, style = "refined") {
  const component = componentName(name, style);
  return "import { " + component + " } from '@rivcurve/react';\n\n"
    + "export default function Example() {\n  return <" + component + " size={" + size + "} />;\n}";
}
