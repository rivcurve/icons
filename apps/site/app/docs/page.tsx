import { pageMetadata } from "@/lib/site-metadata";
import Link from "next/link";
import { isPublishedReactIcon, publishedIconCount, publishedIconVersion } from "@/lib/published-icons.mjs";
import { Icon } from "@/components/icon";
import { Badge } from "@/components/arc/badge/badge";
import { hasFilledArtwork, icons } from "@/lib/catalog";
import { issues, releases, repository } from "@/lib/project-links";
import { CodeExample } from "./code-example";
import { DocsJump, DocsNavigation } from "./navigation";
import styles from "./docs.module.css";

export const metadata = pageMetadata(
  "/docs/", "Documentation · Rivcurve",
  "Install Rivcurve for React or use it as SVG. Copy a working example, then check size, color and accessibility.",
  "docs", "Rivcurve documentation with the folder-open drawing",
);

const reactInstall = "npm install @rivcurve/react@" + publishedIconVersion;
const reactExample = "import { FolderOpenIcon } from '@rivcurve/react';\n\nexport default function Example() {\n  return (\n    <button type=\"button\">\n      <FolderOpenIcon size={20} />\n      Open folder\n    </button>\n  );\n}";
const svgInstall = "npm install @rivcurve/icons@" + publishedIconVersion;
const svgCopy = "cp node_modules/@rivcurve/icons/svg/refined/folder-open.svg ./folder-open.svg";
const svgExample = "<!doctype html>\n<html lang=\"en\">\n<meta charset=\"utf-8\">\n<title>Rivcurve SVG example</title>\n<button type=\"button\">\n  <img\n    src=\"./folder-open.svg\"\n    width=\"20\"\n    height=\"20\"\n    alt=\"\"\n  />\n  Open folder\n</button>\n</html>";
const accessibleExample = "import { FolderOpenIcon, ShieldCheckIcon }\n  from '@rivcurve/react';\n\nexport default function Example() {\n  return (\n    <>\n      <button type=\"button\" aria-label=\"Open folder\">\n        <FolderOpenIcon size={20} />\n      </button>\n      <ShieldCheckIcon size={20} aria-label=\"Verified\" />\n    </>\n  );\n}";
const filled = icons.filter(hasFilledArtwork);
const previewRefined = icons.filter(({ name }) => !isPublishedReactIcon(name, "refined"));

function SectionTitle({ id, index, title, note }: { id: string; index: string; title: string; note?: string }) {
  return (
    <div className={styles.sectionHeading}>
      <span className={styles.index} aria-hidden="true">{index}</span>
      <h2 id={id} tabIndex={-1}>{title}</h2>
      {note && <Badge size="sm" outline pill>{note}</Badge>}
    </div>
  );
}

const gridLines = Array.from({ length: 25 }, (_, i) => `M${i} 0V24 M0 ${i}H24`).join(" ");

function FolderPlate() {
  return (
    <figure className={styles.plate}>
      <div className={styles.plateDrawing} aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path className={styles.plateLines} d={gridLines} strokeWidth=".06" />
          <path className={styles.plateAxes} d="M-1 12H25 M12-1V25" strokeWidth=".08" strokeDasharray=".3 .3" />
          <path className={styles.plateAxes} d="M-1 0H1M0-1V1 M23 0H25M24-1V1 M-1 24H1M0 23V25 M23 24H25M24 23V25" strokeWidth=".12" />
        </svg>
        <Icon name="folder-open" size={240} />
      </div>
      <figcaption><span>folder-open</span><span>Refined · 24 × 24</span></figcaption>
    </figure>
  );
}

function FolderPreview() {
  return (
    <figure className={styles.preview}>
      <figcaption><span>Result</span><span>20 px · Refined</span></figcaption>
      <span className={styles.sampleButton}><Icon name="folder-open" size={20} /> Open folder</span>
    </figure>
  );
}

export default function DocsPage() {
  return (
    <div className={`wrap ${styles.layout}`}>
        <header className={styles.intro}>
          <div>
            <div className={styles.introMeta}><p className={styles.eyebrow}>Rivcurve manual</p><span className={styles.edition}>v{publishedIconVersion} · Alpha</span></div>
            <h1 id="overview" tabIndex={-1}>Get started</h1>
            <p className={styles.lede}>Add a Rivcurve icon to your interface. Use a React component or take the SVG anywhere.</p>
          </div>
          <FolderPlate />
        </header>
        <DocsNavigation />
        <article className={styles.content} aria-label="Using Rivcurve">
          <div className={styles.routes} aria-label="Choose how to use Rivcurve">
            <DocsJump to="react" className={styles.route}>
              <span className={styles.index} aria-hidden="true">01</span>
              <span><strong>Use React</strong><small>Import a named component.</small></span>
              <Icon name="arrow-right" size={17} />
            </DocsJump>
            <DocsJump to="svg" className={styles.route}>
              <span className={styles.index} aria-hidden="true">02</span>
              <span><strong>Use SVG</strong><small>Download a file or the pack.</small></span>
              <Icon name="arrow-right" size={17} />
            </DocsJump>
          </div>


        <section className={styles.section} aria-labelledby="react">
          <SectionTitle id="react" index="01" title="Use React" note="Refined" />
          <p>Install <code>@rivcurve/react</code> in an existing React project. Use the example in <code>src/App.tsx</code> (Vite) or <code>app/page.tsx</code> (Next.js).</p>
          <CodeExample label="Terminal" language="sh" copyLabel="Copy install" source={reactInstall} />
          <div className={styles.illustratedExample}>
            <FolderPreview />
            <CodeExample label="App.tsx" copyLabel="Copy React" source={reactExample} />
          </div>
          <p>For another icon, choose a size in its catalog detail, switch to <b>React</b>, then select <b>Copy React</b>. If an icon only offers SVG, that artwork is not in this React release.</p>

          <h3>Component props</h3>
          <dl className={styles.definitions}>
            <div><dt><code>size</code></dt><dd>Sets width and height together. Default: <code>24</code>. Start with <code>16</code>, <code>20</code> or <code>24</code>.</dd></div>
            <div><dt><code>color</code></dt><dd>Sets stroke color. By default <code>currentColor</code> inherits the text color.</dd></div>
            <div><dt><code>strokeWidth</code></dt><dd>Sets stroke thickness on the drawing grid. Default: <code>2</code>.</dd></div>
            <div><dt>SVG props and <code>ref</code></dt><dd>Pass attributes such as <code>className</code>, <code>aria-label</code> and <code>title</code>. The ref points to the root <code>&lt;svg&gt;</code>.</dd></div>
          </dl>
          <p><strong>Bundle only what you use.</strong> Prefer a named import such as <code>FolderOpenIcon</code>. The package exports separate ESM modules to support tree shaking. Production results depend on your bundler; avoid looking up icons by indexing a namespace import with a dynamic key.</p>
        </section>

        <section className={styles.section} aria-labelledby="svg">
          <SectionTitle id="svg" index="02" title="Use SVG" note="Any stack" />
          <p id="download-steps"><strong>One file:</strong> open <Link href="/icons/folder-open/">Folder open</Link>, pick a size and download <code>folder-open.svg</code>. Save it next to <code>index.html</code>. No build step required.</p>
          <p><strong>The published Refined set:</strong> install <code>@rivcurve/icons</code> in an existing npm project. Copy the SVG from the package to the directory that will serve your HTML.</p>
          <CodeExample label="Terminal" language="sh" copyLabel="Copy install" source={svgInstall} />
          <CodeExample label="Terminal" language="sh" copyLabel="Copy command" source={svgCopy} />
          <CodeExample label="index.html" copyLabel="Copy HTML" source={svgExample} />
          <p>Open <code>index.html</code> in a browser. The empty <code>alt</code> leaves the visible button text as its accessible name.</p>

          <h3 id="styling" tabIndex={-1}>Size and color</h3>
          <div className={styles.sizeSample} aria-label="Folder icon at 16, 20 and 24 pixels">
            {[16, 20, 24].map((size) => <div key={size}><Icon name="folder-open" size={size} /><span>{size} px</span></div>)}
          </div>
          <p id="current-color">Keep the <code>24 × 24</code> viewBox and change the width and height together. Inline SVG inherits text color through <code>currentColor</code>. An SVG loaded as <code>&lt;img&gt;</code> does not inherit the surrounding page color.</p>
          <p id="stroke">The default Refined stroke is 2 units. Keep it consistent across related icons, and test weight changes at 16 px.</p>
        </section>

        <section className={styles.section} aria-labelledby="vue">
          <SectionTitle id="vue" index="03" title="Vue and other stacks" />
          <p>Only the React and SVG packages are published. In Vue or another stack, follow the <DocsJump to="svg">SVG guide</DocsJump> and save the file in the app’s public assets, or inline the SVG when it should inherit text color.</p>
        </section>

        <section className={styles.section} aria-labelledby="accessibility">
          <SectionTitle id="accessibility" index="04" title="Accessibility" />
          <dl className={styles.definitions}>
            <div><dt>Text already names it</dt><dd>React icons are decorative by default. Use <code>alt=""</code> for an SVG image or <code>aria-hidden="true"</code> for a decorative inline SVG.</dd></div>
            <div id="icon-buttons"><dt>Icon-only control</dt><dd>Name the control itself, not the decoration inside it.</dd></div>
            <div><dt>Standalone meaning</dt><dd>Give a React icon an <code>aria-label</code>, <code>aria-labelledby</code> or <code>title</code>. The component uses <code>role="img"</code> when labelled. For a standalone SVG image, use descriptive <code>alt</code> text.</dd></div>
          </dl>
          <CodeExample label="Accessibility.tsx" copyLabel="Copy React" source={accessibleExample} />
        </section>

        <section className={styles.section} aria-labelledby="releases">
          <SectionTitle id="releases" index="05" title="What ships today" />
          <dl className={styles.definitions}>
            <div><dt>Published · {publishedIconVersion}</dt><dd>{publishedIconCount} Refined icons as <a href={"https://www.npmjs.com/package/@rivcurve/react/v/" + publishedIconVersion}>React components</a> and <a href={"https://www.npmjs.com/package/@rivcurve/icons/v/" + publishedIconVersion}>SVG files</a>. Icon names can change before 1.0.</dd></div>
            {previewRefined.length > 0 && <div><dt>Catalog · Refined previews</dt><dd>{previewRefined.length} newer Refined icons are available as SVGs on the site, but not in the npm packages.</dd></div>}
            <div><dt>Catalog · Filled pilot</dt><dd>{filled.length} Filled SVGs are available to copy or download on the site. They are not in either npm package.</dd></div>
            <div><dt>Planned</dt><dd>Broader Filled coverage and more framework packages. Use SVG today for Vue and other stacks.</dd></div>
          </dl>
          <ul className={styles.filledList} aria-label="Filled SVG pilot">
            {filled.map(({ name }) => (
              <li key={name}><Link href={`/icons/${name}/?style=filled`}><Icon name={name} variant="filled" size={20} />{name.replaceAll("-", " ")}</Link></li>
            ))}
          </ul>
        </section>

        <section className={styles.section} aria-labelledby="contributing">
          <SectionTitle id="contributing" index="06" title="Contributing" />
          <p>For an icon request, describe the UI action or state and show where it appears. Read the <a href={`${repository}/blob/main/DESIGN_GUIDELINES.md`}>design guidelines</a>, <a href={issues}>open issues</a> or <a href={releases}>follow releases</a>.</p>
        </section>
      </article>
    </div>
  );
}
