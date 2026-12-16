"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CopyButton } from "@/components/arc/copy-button/copy-button";
import { Badge } from "@/components/arc/badge/badge";
import { RadioCards } from "@/components/arc/radio-cards/radio-cards";
import { IconGrid } from "@/components/icon-grid";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import { Icon } from "@/components/icon";
import {
  hasFilledArtwork, iconArtwork, icons, iconSizes, parseIconSize, parseIconVariant, variantOptions,
  type IconRecord, type IconSize, type IconVariant,
} from "@/lib/catalog";
import { catalogHref, emptyFilters, iconHref, iconParams, readFilters } from "@/lib/catalog-links";
import { ExportActions } from "./export-actions";

const previewOptions = [
  { value: "preview", label: "Icon" },
  { value: "grid", label: "Grid" },
];

export function IconDetailsContent({ icon, categoryLabel }: { icon: IconRecord; categoryLabel: string }) {
  const [origin, setOrigin] = useState("");
  const [variant, setVariant] = useState<IconVariant>("refined");
  const [mode, setMode] = useState("preview");
  const [filters, setFilters] = useState(emptyFilters);
  const [size, setSize] = useState<IconSize>(24);

  useEffect(() => {
    function readLocation() {
      const params = new URLSearchParams(window.location.search);
      setOrigin(window.location.origin);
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
  // Share only the drawing and size, never someone's search terms or tracking parameters.
  const shareHref = origin + iconHref(icon.name, iconParams(size, artwork.variant));
  const filtered = !!filters.query || filters.category !== "all";

  const group = artwork.variant === "filled" ? icons.filter(hasFilledArtwork) : icons.filter((item) => item.category === icon.category);
  const related = group.filter((item) => item.name !== icon.name).slice(0, 6);
  const relatedFilters = artwork.variant === "filled" ? emptyFilters : { query: "", category: icon.category };
  const relatedParams = iconParams(size, artwork.variant, relatedFilters);

  return (
    <article className="wrap subpage details">
      <div className="detail-nav">
        <Link href={catalogHref(params)} className="text-link">
          <Icon name="arrow-left" size={15} /> {filtered ? "Back to results" : "All icons"}
        </Link>
        <CopyButton key={shareHref} label="Copy link" value={shareHref} variant="plain" disabled={!origin} />
      </div>
      <header className="detail-heading">
        <div>
          <h1 tabIndex={-1}>{icon.name}</h1>
          <div className="detail-meta">
            <Badge size="sm" outline pill>{artwork.variant === variant ? styleLabel : "Refined only"}</Badge>
            <Link href={catalogHref(iconParams(size, artwork.variant, { query: "", category: icon.category }))}>{categoryLabel}</Link>
          </div>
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
          <div className="detail-modes">
            <span>24 × 24 units</span>
            <SegmentedControl
              className="arc-segments"
              label="Preview mode"
              options={previewOptions}
              value={mode}
              onValueChange={setMode}
            />
          </div>
          <div className="detail-drawing" data-grid={mode === "grid" || undefined}>
            <Icon name={icon.name} size={120} variant={artwork.variant} />
          </div>
          <div className="detail-sizes">
            <p id="export-size">Export size</p>
            <RadioCards
              aria-labelledby="export-size"
              samples
              options={iconSizes.map((value) => ({
                value: String(value), label: value + " px",
                icon: <Icon name={icon.name} size={value} variant={artwork.variant} />,
              }))}
              value={String(size)}
              onValueChange={(value) => change(parseIconSize(value), variant)}
            />
          </div>
        </div>
        <ExportActions key={artwork.variant} icon={icon} variant={artwork.variant} size={size} />
      </div>
      {related.length > 0 && (
        <section className="detail-related">
          <h2>{artwork.variant === "filled" ? "More Filled icons" : "More in " + categoryLabel}</h2>
          <IconGrid icons={related} size={24} variant={artwork.variant} params={relatedParams} />
        </section>
      )}
    </article>
  );
}
