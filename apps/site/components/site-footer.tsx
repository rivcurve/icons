import Link from "next/link";
import { catalogAnchor } from "@/lib/catalog-links";
import { BrandMark } from "@/components/brand";
import { issues, releases, repository } from "@/lib/project-links";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div className="footer-intro">
          <a href="/" className="wordmark"><BrandMark /> Rivcurve</a>
          <p>Rounded icons for React and SVG.</p>
          <p><a href={`${repository}/blob/main/LICENSE`}>MIT license</a> · vend1k12 and Rivcurve contributors</p>
        </div>
        <nav aria-label="Library">
          <h2>Library</h2>
          <a href={catalogAnchor}>Icon catalog</a>
          <Link href="/docs/">Get started</Link>
        </nav>
        <nav aria-label="Project">
          <h2>Project</h2>
          <a href={repository}>Source on GitHub</a>
          <a href={issues}>Issues</a>
          <a href={releases}>Releases</a>
          <Link href="/docs/#contributing">Contributing</Link>
        </nav>
      </div>
    </footer>
  );
}
