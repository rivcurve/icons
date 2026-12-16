# Arc UI in Rivcurve

The site uses the [public Arc Free registry](https://uiarc.dev/docs/installation). [Source hashes](registry-sources.json) identify the upstream **registry responses**, not the adapted files. Keep the [MIT notice](../../public/notices/arc-ui.txt) in the export. No Arc Pro code or extra icon family is required.

| Surface | Arc components | Rivcurve behavior |
| --- | --- | --- |
| Shared header | Button, Kbd, Dialog, Command Palette, Theme Switch, Tooltip | Both searches use the catalog's ranking. One active option, arrow keys, Home/End, Enter to navigate and Escape to restore the opener. Light, Dark and System preferences. |
| Home and catalog | Search Field, Select, Segmented Control, Button, Empty State | Filters in the URL, grouped Filled results and reset that restores focus to search. The example switcher uses the same Segmented Control. |
| Icon pages | Badge, Radio Cards, Segmented Control, Button | Real 16/20/24 px samples. Toggle the 24-unit grid without changing exports. The ButtonLink adaptation keeps real links and downloads. |
| Docs | Select, Badge | Compact section navigation preserves fragments, Back/Forward and heading focus. The desktop table of contents stays a list of links. |
| Examples and exports | Code Block, Copy Button | Copy the exact text. A published-name manifest gates React snippets; Filled is SVG-only. |
| Not found | Empty State, Button | A top-level heading, original Rivcurve artwork and links back to icons and documentation. |

## Boundaries

Use real URLs for navigation, the wordmark, icon grid cells, category links, fragment targets and the skip link. An icon link is not a radio or a command button. The old `/icons/` address only redirects to the catalog and offers a fallback link.

Headings, text, landmarks, SVG geometry and **illustrative** rows in the product examples use semantic HTML or SVG. The demo table is not a form; its decorative controls should not create false tab stops. Code snippets can demonstrate native markup.

## Maintaining the integration

- `rivcurve.css` maps Arc variables to the light and dark Rivcurve palettes. Preserve these mappings and Refined artwork when comparing an update against the registered source.
- Import control components from this directory. Keep Radix and Motion in the site only, never the icon packages.
- `npm test` checks registry bookkeeping and parses application JSX for direct controls outside this directory. It intentionally ignores sample code inside strings. This is a regression guard, not proof of visual or behavioral equivalence.
- If a control lacks a suitable free equivalent, document the semantic requirement and review a narrow exception instead of disguising a generic element as an Arc primitive.
- Check 320, 390 and 1280 px in both themes. Verify keyboard focus, reduced motion, search → size/style → copy or download → Back, and compact documentation anchors.
