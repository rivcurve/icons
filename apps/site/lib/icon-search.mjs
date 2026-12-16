// Match the names people see in the catalog, React code and SVG downloads.
/** @param {string} query */
function normalize(query) {
  return query.trim()
    .replace(/\.svg$/i, "")
    .replace(/(.+)Icon$/, "$1")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .toLowerCase()
    .replace(/[\s_-]+/g, " ")
    .trim();
}

/**
 * Stable within each rank so browsing a category retains the curated order.
 * @template {{ name: string, category: string, keywords: string[] }} T
 * @param {T[]} icons
 * @param {string} query
 * @param {string} [category]
 * @returns {T[]}
 */
export function matchIcons(icons, query, category = "all") {
  const pool = category === "all" ? icons : icons.filter((icon) => icon.category === category);
  if (!query.trim()) return pool;
  const input = normalize(query);
  if (!input) return [];
  const terms = input.split(" ");
  const target = terms.join("-");
  const matches = [];

  for (const icon of pool) {
    const { name, keywords } = icon;
    const searchable = [name, ...keywords].join(" ");
    const exact = name === target || name.replaceAll("-", "") === terms.join("");
    if (!exact && !terms.every((word) => searchable.includes(word))) continue;

    const words = [...name.split("-"), ...keywords];
    const rank = exact ? 0 : name.startsWith(target) ? 1 : terms.every((word) => words.includes(word)) ? 2 : 3;
    matches.push({ icon, rank });
  }

  return matches.sort((a, b) => a.rank - b.rank).map(({ icon }) => icon);
}
