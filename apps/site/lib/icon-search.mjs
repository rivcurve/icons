// Match names people see in the catalog, React code and SVG downloads.
// Treat pasted developer text as a lookup key only, never as executable code.
function sourceName(query) {
  const text = query.trim();
  const jsx = /^<\s*([a-z][a-z0-9]*icon)(?![a-z0-9_$])(?=\s|\/?>)/i.exec(text);
  const namedImport = /^import\s*\{\s*([a-z][a-z0-9]*icon)(?:\s+as\s+[a-z_$][\w$]*)?\s*\}\s*from\s*['"]@rivcurve\/react['"]\s*;?$/i.exec(text);
  const file = /^(?:[a-z]:)?[\\/]?(?:[@.a-z0-9_-]+[\\/])*([a-z0-9][a-z0-9_-]*)\.svg$/i.exec(text);
  return jsx?.[1] ?? namedImport?.[1] ?? file?.[1] ?? text;
}

/** @param {string} name */
function normalize(name) {
  const token = /^[a-z][a-z0-9]*icon$/i.test(name) ? name.slice(0, -4) : name;
  return token.replace(/([a-z0-9])([A-Z])/g, "$1 $2").toLowerCase().replace(/[\s_-]+/g, " ").trim();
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
  const source = sourceName(query);
  const input = normalize(source);
  if (!input) return [];
  const literal = source.toLowerCase();
  const terms = input.split(" ");
  const target = terms.join("-");
  const compact = terms.join("");
  const matches = [];

  for (const icon of pool) {
    const { name, keywords } = icon;
    const searchable = [name, ...keywords].join(" ");
    const exactName = name === literal;
    const exact = name === target || name.replaceAll("-", "") === compact;
    if (!exactName && !exact && !terms.every((word) => searchable.includes(word))) continue;

    const words = [...name.split("-"), ...keywords];
    const rank = exactName ? 0 : exact ? 1 : name.startsWith(target) ? 2 : terms.every((word) => words.includes(word)) ? 3 : 4;
    matches.push({ icon, rank });
  }

  return matches.sort((a, b) => a.rank - b.rank).map(({ icon }) => icon);
}

// One insert, deletion, replacement or adjacent swap. Short fragments and
// several simultaneous edits don't produce suggestions.
function oneEdit(a, b) {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < Math.min(a.length, b.length) && a[i] === b[i]) i++;
  if (a.length === b.length) {
    return a.slice(i + 1) === b.slice(i + 1)
      || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  }
  return a.length < b.length ? a.slice(i) === b.slice(i + 1) : a.slice(i + 1) === b.slice(i);
}

/**
 * Visible alternatives for an empty search, not part of ordinary results.
 * Other terms must identify the same drawing, and the category stays scoped.
 * @template {{ name: string, category: string, keywords: string[] }} T
 * @param {T[]} icons
 * @param {string} query
 * @param {string} [category]
 * @returns {T[]}
 */
export function suggestIcons(icons, query, category = "all") {
  const value = normalize(sourceName(query));
  if (!/^[a-z]+(?: [a-z]+){0,4}$/.test(value)) return [];
  const terms = value.split(" ");
  if (terms.some(term => term.length > 28)) return [];
  const scores = [];

  for (const icon of icons) {
    if (category !== "all" && icon.category !== category) continue;
    const canonical = icon.name.split("-");
    const keywords = icon.keywords.flatMap(keyword => keyword.toLowerCase().split(/[\s_-]+/));
    const words = [...canonical, ...keywords];
    let correction = 0;
    let score = 0;
    for (const term of terms) {
      if (canonical.includes(term)) continue;
      if (keywords.includes(term)) { score += 1; continue; }
      if (words.some(word => word.startsWith(term))) { score += 2; continue; }
      if (correction || term.length < 4) { correction = -1; break; }
      correction = canonical.some(word => oneEdit(term, word)) ? 1
        : keywords.some(word => oneEdit(term, word)) ? 3 : -1;
      if (correction < 0) break;
    }
    if (correction > 0) scores.push({ icon, rank: score + correction + Math.max(0, canonical.length - terms.length) });
  }

  return scores.sort((a, b) => a.rank - b.rank).slice(0, 3).map(({ icon }) => icon);
}
