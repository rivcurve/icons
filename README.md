# Rivcurve

Open-source interface icons. Clear at small sizes.

[Browse icons](https://rivcurve.pages.dev/#catalog) · [Read the docs](https://rivcurve.pages.dev/docs/) · [Try Filled](https://rivcurve.pages.dev/?style=filled#catalog)

**Alpha 0.1.0.** The [SVG](https://www.npmjs.com/package/@rivcurve/icons/v/0.1.0) and [React](https://www.npmjs.com/package/@rivcurve/react/v/0.1.0) packages ship 108 Refined icons: a 24 × 24 grid, a 2-unit rounded stroke and `currentColor`. Names may change before 1.0. The website catalog contains 138 Refined and 33 Filled drawings, including 25 new pairs for forms and account flows. The 30 newer Refined drawings and all Filled drawings can be copied or downloaded as SVGs from the site, but are not in either published package. See the [roadmap](docs/ROADMAP.md) for the pilot.

## Quick start

In a React project:

```sh
npm install @rivcurve/react@0.1.0
```

```tsx
import { FolderOpenIcon } from '@rivcurve/react';

export default function Example() {
  return <FolderOpenIcon size={20} />;
}
```

Icons are decorative by default. Give an icon-only button an accessible name on the button itself. For a standalone meaningful icon, pass an `aria-label` or `title` to the icon.

For plain SVG, choose **Copy SVG** on the [folder-open page](https://rivcurve.pages.dev/icons/folder-open/) or install the package:

```sh
npm install @rivcurve/icons@0.1.0
cp node_modules/@rivcurve/icons/svg/refined/folder-open.svg ./folder-open.svg
```

Inline SVG inherits the surrounding text color. An external SVG loaded with `<img>` does not.

## Repository layout

- `icons/<style>/<category>/<name>.svg` holds the editable geometry. `refined` is the complete style; `filled` is the website pilot.
- `icons.json` is the manifest: categories, order, icon names and search keywords. Names are the public identifiers.
- `generated/icons.json` and `generated/filled.json` are normalized build outputs. Edit the sources and rebuild them; never edit them by hand.
- `preview.html` is a self-contained catalog for checking icons at 16, 20 and 24 px on light and dark backgrounds. Open `preview.html?qa` for a geometry report.
- `packages/icons` (`@rivcurve/icons`) and `packages/react` (`@rivcurve/react`) are generated from `generated/icons.json` by `scripts/packages.mjs`. Their build output is not committed.
- `apps/site` is the Next.js website with the searchable catalog and the docs.

## Build and check

Use Python 3.12 and Node.js 24 to match CI.

```sh
npm ci
npm run icons   # rebuild both styles and the preview
npm test        # check generated data, build both packages and verify them
```

`npm test` confirms that every React component renders the same geometry as its SVG file, that icons are decorative by default, and that props reach the `<svg>` element. It also checks catalog search, the published-name manifest, the Quick start example and the site’s Arc integration. CI runs the checks and builds the site.

## Run the site

```sh
npm run dev
```

The site opens at [localhost:3000](http://localhost:3000). `npm run build` exports a static site to `apps/site/out/`. See [deployment](docs/DEPLOYMENT.md) for Cloudflare Pages.

The site uses [Arc UI](https://uiarc.dev/components) components mapped to Rivcurve tokens; see the [integration notes](apps/site/components/arc/README.md) for their sources and license.

## Contributing

Icon requests and bug reports are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) and the [Refined design rules](DESIGN_GUIDELINES.md) first.

## License

[MIT](LICENSE) © vend1k12 and Rivcurve contributors.
