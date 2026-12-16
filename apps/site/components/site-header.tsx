"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandMark } from "@/components/brand";
import { Icon } from "@/components/icon";
import { QuickFind } from "@/components/quick-find";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { repository } from "@/lib/project-links";
import { catalogAnchor } from "@/lib/catalog-links";

const pages = [
  { href: catalogAnchor, label: "Icons" },
  { href: "/docs/", label: "Docs" },
];

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="site-header">
      <div className="wrap site-header-inner">
        <a href="/" className="wordmark" aria-label="Rivcurve"><BrandMark /> <span>Rivcurve</span></a>
        <nav className="main-nav" aria-label="Main navigation">
          {pages.map(({ href, label }) => {
            if (href === catalogAnchor && pathname === "/") {
              return <a key={href} href="#catalog" aria-current="page">{label}</a>;
            }
            const active = href === catalogAnchor ? pathname.startsWith("/icons/") : pathname.startsWith("/docs");
            return <Link key={href} href={href} aria-current={active ? "page" : undefined}>{label}</Link>;
          })}
          {pathname === "/" && <a href="#examples">In use</a>}
        </nav>
        <div className="site-tools">
          <QuickFind />
          <a className="github-link" href={repository}>GitHub <Icon name="external-link" size={14} /></a>
          <ThemeSwitcher />
        </div>
      </div>
    </header>
  );
}
