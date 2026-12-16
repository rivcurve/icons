"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CopyButton } from "@/components/arc/copy-button/copy-button";
import { Badge } from "@/components/arc/badge/badge";
import { Plate, ProofScale } from "@/components/specimen";
import { drawingNodes } from "@/lib/drawing-nodes";
import { IconGrid } from "@/components/icon-grid";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import { Icon } from "@/components/icon";
import {
  hasFilledArtwork, iconArtwork, icons, parseIconSize, parseIconVariant, variantOptions,
  type IconRecord, type IconSize, type IconVariant,
} from "@/lib/catalog";
import { catalogHref, emptyFilters, iconHref, iconParams, readFilters } from "@/lib/catalog-links";
import { ExportActions } from "./export-actions";

const previewOptions = [
  { value: "preview", label: "Icon" },
  { value: "grid", label: "Construction" },
];

export function IconDetailsContent({ icon, categoryLabel }: { icon: IconRecord; categoryLabel: string }) {
  const [origin, setOrigin] = useState("");
  const [variant, setVariant] = useState<IconVariant>("refined");
  const [mode, setMode] = useState("grid");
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
    <article className="wrap detail-desk">
      <div className="detail-nav">
        <Link href={catalogHref(params)} className="text-link">
          <Icon name="arrow-left" size={15} /> {filtered ? "Back to results" : "All icons"}
        </Link>
        <CopyButton key={shareHref} label="Copy link" value={shareHref} variant="plain" disabled={!origin} />
      </div>
      <header className="detail-heading">
        <div>
          <div className="detail-identity">
            <p className="detail-kicker">Icon / <Link href={catalogHref(iconParams(size, artwork.variant, { query: "", category: icon.category }))}>{categoryLabel}</Link></p>
            {!hasFilledArtwork(icon) && <Badge size="sm" outline pill>{artwork.variant === variant ? styleLabel : "Refined only"}</Badge>}
          </div>
          <h1 tabIndex={-1}>{icon.name}</h1>
        </div>
        {hasFilledArtwork(icon) && <div className="detail-style">
          <SegmentedControl
            className="arc-segments detail-variant"
            label="Icon style"
            options={variantOptions}
            value={variant}
            onValueChange={(value) => change(size, parseIconVariant(value))}
          />
        </div>}
      </header>
      <div className="detail-grid">
        <section className="detail-specimen" aria-labelledby="drawing-label">
          <div className="detail-chapter">
            <h2 className="detail-label" id="drawing-label" aria-label="Drawing">01 <span>Drawing</span></h2>
            <span className="detail-dimensions">24 × 24 units</span>
          </div>
          <Plate name={icon.name} variant={artwork.variant} grid={mode === "grid"}
            construction={mode === "grid" ? drawingNodes(artwork.shapes) : null} />
          <div className="detail-modes">
            <span>{artwork.variant === "filled" ? "Filled · SVG only" : "Refined · 2-unit stroke"}</span>
            <SegmentedControl
              className="arc-segments"
              label="Preview mode"
              options={previewOptions}
              value={mode}
              onValueChange={setMode}
            />
          </div>
          <ProofScale icon={icon} variant={artwork.variant} size={size} onSize={(value) => change(value, variant)} />
        </section>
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
