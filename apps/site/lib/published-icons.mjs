// Populate this manifest from the published SVG metadata and React exports,
// not from the potentially newer website catalog.
import release from "./published-icons.json" with { type: "json" };
import { reactExample } from "../../../scripts/react-export.mjs";

const publishedRefined = new Set(release.refined);

export const publishedIconVersion = release.version;
export const publishedIconCount = publishedRefined.size;

/** @param {string} name @param {string} variant */
export function isPublishedReactIcon(name, variant) {
  return variant === "refined" && publishedRefined.has(name);
}

/** @param {string} name @param {string} variant @param {number} size */
export function publishedReactExample(name, variant, size) {
  return isPublishedReactIcon(name, variant) ? reactExample(name, size) : undefined;
}
