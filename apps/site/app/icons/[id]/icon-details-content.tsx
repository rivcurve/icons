"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import { Icon } from "@/components/icon";
import {
  hasFilledArtwork, iconArtwork, iconSizes, parseIconSize, parseIconVariant, variantOptions,
  type IconRecord, type IconSize, type IconVariant,
} from "@/lib/catalog";
import { catalogHref, emptyFilters, iconParams, readFilters } from "@/lib/catalog-links";
import { ExportActions } from "./export-actions";

export function IconDetailsContent({ icon, categoryLabel }: { icon: IconRecord; categoryLabel: string }) {
  const [variant, setVariant] = useState<IconVariant>("refined");
  const [filters, setFilters] = useState(emptyFilters);
  const [size, setSize] = useState<IconSize>(24);

  useEffect(() => {
    function readLocation() {
      const params = new URLSearchParams(window.location.search);
      setFilters(readFilters(params));
      setVariant(parseIconVariant(params.get("style")));
      setSize(parseIconSize(params.get("size")));
    }

    readLocation();
    window.addEventListener("popstate", readLocation);
    return () => window.removeEventListener("popstate", readLocation);
  }, []);

  function change(nextSize: IconSize, nextVariant: IconVariant) {
    setSize(nextSize);
    setVariant(nextVariant);
    const url = new URL(window.location.href);
    url.search = iconParams(nextSize, nextVariant, filters).toString();
    window.history.replaceState(null, "", url);
  }

  const artwork = iconArtwork(icon, variant);
  const styleLabel = artwork.variant === "filled" ? "Filled" : "Refined";
  const params = iconParams(size, variant, filters);
  const filtered = !!filters.query || filters.category !== "all";

  return (
    <article className="wrap subpage details">
      <Link href={catalogHref(params)} className="text-link"><Icon name="arrow-left" size={15} /> {filtered ? "Back to results" : "All icons"}</Link>
      <header className="detail-heading">
        <div>
          <h1 tabIndex={-1}>{icon.name}</h1>
          <p>{artwork.variant === variant ? styleLabel : "Refined only"} · {categoryLabel}</p>
        </div>
        {hasFilledArtwork(icon) && (
          <SegmentedControl
            className="arc-segments"
            label="Icon style"
            options={variantOptions}
            value={variant}
            onValueChange={(value) => change(size, parseIconVariant(value))}
          />
        )}
      </header>
      <div className="detail-grid">
        <div className="detail-specimen">
          <div className="detail-drawing"><Icon name={icon.name} size={112} variant={artwork.variant} /></div>
          <fieldset className="detail-sizes">
            <legend>Export size</legend>
            {iconSizes.map((value) => (
              <label key={value}>
                <input
                  type="radio"
                  name="size"
                  value={value}
                  checked={value === size}
                  onChange={() => change(value, variant)}
                />
                <Icon name={icon.name} size={value} variant={artwork.variant} />
                <span>{value} px</span>
              </label>
            ))}
          </fieldset>
        </div>
        <ExportActions key={artwork.variant} icon={icon} variant={artwork.variant} size={size} />
      </div>
    </article>
  );
}
