import Link from "next/link";
import { ButtonLink } from "@/components/arc/button/button";
import { Catalog } from "@/components/catalog";
import { Icon } from "@/components/icon";
import { PackageExample } from "@/components/package-example";
import { ProductPreview } from "@/components/product-preview";
import { issues, repository } from "@/lib/project-links";
import { pageMetadata } from "@/lib/site-metadata";
import { icons } from "@/lib/catalog";
import "./catalog.css";
import "./homepage.css";

export const metadata = pageMetadata(
  "/", "Rivcurve — Icons for real interfaces",
  `Browse ${icons.length} rounded, open-source icons for product interfaces. Preview at real sizes, download SVGs and copy React examples.`,
  "home", "Rivcurve icon library with the shield-check drawing",
);

const principles = [
  { icon: "layout-grid", title: "Clear at small sizes", text: "Compare each icon at 16, 20 and 24 px in the catalog." },
  { icon: "git-branch", title: "One drawing per icon", text: "The SVG and React packages use the same Refined paths." },
  { icon: "file-text", title: "Built to be shared", text: "Inspect the source and see the rules behind Refined on GitHub." },
];

export default function Home() {
  return (
    <>
      <section className="wrap home-intro">
        <div>
          <h1>Icons for real interfaces.</h1>
          <p>Rounded icons for React and SVG. Open source under MIT.</p>
          <div className="intro-links">
            <ButtonLink href="/docs/">Get started <Icon name="arrow-right" size={17} /></ButtonLink>
            <a href="#examples" className="text-link">See in use <Icon name="chevron-down" size={15} /></a>
          </div>
        </div>
        <figure className="style-proof" aria-label="Compare the two shield-check drawings">
          <Link href="/icons/shield-check/" aria-label="Open shield-check in Refined">
            <span><Icon name="shield-check" size={120} /></span>
            Refined
          </Link>
          <Link href="/icons/shield-check/?style=filled" aria-label="Open shield-check in Filled">
            <span><Icon name="shield-check" size={120} variant="filled" /></span>
            Filled
          </Link>
        </figure>
      </section>

      <section id="catalog" className="wrap home-catalog" aria-labelledby="catalog-title">
        <header className="section-heading">
          <h2 id="catalog-title">Icon library</h2>
          <p>24 × 24 grid <span aria-hidden="true">·</span> 2-unit outline</p>
        </header>
        <Catalog />
      </section>

      <section id="examples" className="hero-shell" aria-labelledby="example-title">
        <div className="wrap hero demo-section">
          <div className="hero-copy">
            <h2 id="example-title">See Refined in use.</h2>
            <p>Compare the same icons in a file manager, a finance dashboard and developer tools.</p>
            <a className="text-link demo-jump" href="#catalog">Back to icons <Icon name="chevron-down" className="arrow-up" size={16} /></a>
          </div>
          <ProductPreview />
        </div>
      </section>

      <section className="wrap intro-section" aria-labelledby="use-rivcurve">
        <div>
          <h2 id="use-rivcurve">Use Rivcurve</h2>
          <p>Copy a working example for React, or paste inline SVG into your HTML.</p>
        </div>
        <PackageExample />
      </section>

      <section className="wrap principles-section" aria-labelledby="principles-title">
        <h2 id="principles-title">Built for everyday UI</h2>
        <ul>
          {principles.map(({ icon, title, text }) => (
            <li key={title}><Icon name={icon} /><h3>{title}</h3><p>{text}</p></li>
          ))}
        </ul>
      </section>
      <section className="wrap project-section" aria-labelledby="project-title">
        <div><h2 id="project-title">Follow the project on GitHub</h2><p>Explore the source, read the release notes or request an icon.</p></div>
        <div className="project-actions">
          <ButtonLink href={repository}>View repository <Icon name="external-link" size={16} /></ButtonLink>
          <a className="text-link" href={issues}>Project issues <Icon name="arrow-right" size={16} /></a>
        </div>
      </section>
    </>
  );
}
