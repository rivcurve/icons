# Cloudflare Pages

Rivcurve uses the Next.js static export in an npm workspace. No server runtime is needed for the current routes.

The site is live at **https://rivcurve.pages.dev**. The Pages project `rivcurve` is connected to `rivcurve/icons` through the Cloudflare Workers and Pages GitHub app: every push to `main` deploys production, and pushes to `work/*` branches get preview URLs. Builds use `NODE_VERSION=24`.

If the project ever needs to be recreated, keep **Root directory** at the repository root so the install can read the root package lock and workspace configuration. Use these build settings:

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Build command | `npm run build` |
| Build output directory | `apps/site/out` |

After a deploy, verify the home page, documentation and a direct URL such as `/icons/download/`. The build also checks the exported sitemap, canonical URLs and social preview files. The PNG cards are generated from the original Refined drawings at build time and are not part of either npm package.

If the public domain changes, update `siteOrigin` in [site-metadata.ts](../apps/site/lib/site-metadata.ts) as well as the README links. Branch previews intentionally point crawlers to the public site. Copy link uses the current site and preserves the actual drawing and size, not the search query.

## Releasing packages

`npm test` verifies both styles and packs both candidates without publishing. To keep the exact archives for clean consumer tests, run:

```sh
dir="$(mktemp -d)"
npm run packages
npm pack --ignore-scripts --json --pack-destination "$dir" ./packages/icons ./packages/react > "$dir/pack.json"
npm run check:archives -- --candidate-dir "$dir"
```

Install both archives in a clean Vite and Next.js application before publishing. Check a single named import, a Filled deep import, the corresponding SVG and a labelled icon.

Both package versions must match. After the release preparation is reviewed, merge to `main`, verify the exact commit's checks, and push a matching version tag for that commit (for example, `v0.2.0`). The tag triggers `.github/workflows/publish.yml` and npm trusted publishing. The two package uploads are sequential; if only one succeeds, do not re-publish it or move the tag just to retry.

Verify both registry versions, their tarball integrity and `latest` tags before updating the site's pinned snapshot or enabling new React snippets. To recheck two already downloaded registry archives against the current snapshot, use `npm run check:archives -- --published-dir /path/to/tarballs`. A candidate archive is not a published release, even if their version labels match.

References: [Next.js static export on Pages](https://developers.cloudflare.com/pages/framework-guides/nextjs/deploy-a-static-nextjs-site/) · [Build configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/) · [Custom domains](https://developers.cloudflare.com/pages/configuration/custom-domains/).
