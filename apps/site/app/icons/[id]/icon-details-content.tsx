"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/icon";
import { iconArtwork, parseIconVariant, type IconRecord, type IconVariant } from "@/lib/catalog";
import { catalogHref } from "@/lib/catalog-links";
import { SvgActions } from "./svg-actions";

export function IconDetailsContent({ icon, categoryLabel }: { icon: IconRecord; categoryLabel: string }) {
  const [variant, setVariant] = useState<IconVariant>("refined");

  useEffect(() => {
    function readLocation() {
      setVariant(parseIconVariant(new URLSearchParams(window.location.search).get("style")));
    }

    readLocation();
    window.addEventListener("popstate", readLocation);
    return () => window.removeEventListener("popstate", readLocation);
  }, []);

  const artwork = iconArtwork(icon, variant);
  const styleLabel = artwork.variant === "filled" ? "Filled" : "Refined";
  const backHref = catalogHref(new URLSearchParams(variant === "filled" ? "style=filled" : ""));

  return (
    <article className="wrap subpage details">
      <Link href={backHref} className="text-link">← All icons</Link>
      <header>
        <h1>{icon.name}</h1>
        <p>{styleLabel} · {categoryLabel}{artwork.variant !== variant && " · Refined only"}</p>
      </header>
      <div className="detail-grid">
        <div className="detail-specimen">
          <Icon name={icon.name} size={112} variant={artwork.variant} />
          <ul>
            {[16, 20, 24].map((size) => (
              <li key={size}><Icon name={icon.name} size={size} variant={artwork.variant} /><span>{size} px</span></li>
            ))}
          </ul>
        </div>
        <SvgActions icon={icon} variant={artwork.variant} />
      </div>
    </article>
  );
}
