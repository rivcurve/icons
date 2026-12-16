# Arc UI components for Rivcurve

Button, Search Field, Segmented Control, Select, Code Block, Copy Button and the shared motion presets come from the [public Arc UI registry](https://uiarc.dev/docs/installation). See [registry-sources.json](registry-sources.json) for the exact items and checksums, and [the MIT notice](../../public/notices/arc-ui.txt) for attribution.

`rivcurve.css` maps component variables to our active Rivcurve palette and layout tokens. It replaces the default Arc theme. Search Field, Select and the documentation controls use Refined glyphs so the website does not need a second icon library.

When updating an item, compare its registry source and preserve our token mappings and Refined icon adaptations.

## Navigation

The quick finder composes Arc Dialog, Command Palette, Button and Kbd. The palette takes a controlled query and the catalog's ranked results so names, keywords, React exports and SVG files match identically in both searches. It keeps Arc's grouped results, keyboard selection, active indicator and list motion. Escape closes the entire dialog.

The Arc Theme Switch uses Rivcurve icons and extends the original two appearances with an explicit System option. Its three choices share an accessible radio group and use Arc Tooltip. Only the site's package needs the Radix Dialog and Tooltip peers. The header and footer navigate URLs with ordinary links, not tabs.

## Documentation

On compact screens Arc Select moves to the selected heading, with the same fragment history as the desktop table of contents. The desktop list stays a list of native links so users can bookmark, copy or open a section in a new tab. Package status and section notes use Arc Badge.

## Actions and empty states

Arc Button supplies catalog reset actions. The companion ButtonLink shares its classes and press motion, retaining real links and downloads instead of nesting controls. Arc Empty State uses Rivcurve glyphs, a section heading for no matches and a top-level heading on the exported 404 page.

## Icon details

Arc Radio Cards expose actual-size 16, 20 and 24 px glyphs, not decorative icons normalized to one size. Arc Segmented Control switches the preview grid independently of the exported SVG and React code. The shared icon grid uses genuine links; style and release labels use Arc Badge. Unpublished names only offer SVG until both published archives and the release manifest agree.
