"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icon";
import { EmptyState } from "@/components/arc/empty-state/empty-state";
import { Button } from "@/components/arc/button/button";
import { SearchField } from "@/components/arc/search-field/search-field";
import { Select } from "@/components/arc/select/select";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import {
  categories, hasFilledArtwork, iconSizes, parseIconSize, parseIconVariant, searchIcons, variantOptions,
  type IconRecord, type IconSize, type IconVariant,
} from "@/lib/catalog";
import { catalogHref, emptyFilters, iconHref, iconParams, queryLimit, readFilters } from "@/lib/catalog-links";

const sizeOptions = iconSizes.map((size) => ({ value: String(size), label: `${size} px` }));
const categoryOptions = [{ value: "all", label: "All categories" }, ...categories.map(({ id, label }) => ({ value: id, label }))];

function IconGrid({ icons, size, variant, params }: {
  icons: IconRecord[]; size: IconSize; variant: IconVariant; params: URLSearchParams;
}) {
  return (
    <ul className="catalog-grid" aria-label={variant === "filled" ? "Filled icons" : "Refined icons"}>
      {icons.map(({ name }) => (
        <li key={name}>
          <Link href={iconHref(name, params)} prefetch={false}>
            <Icon name={name} size={size} variant={variant} />
            <span>{name}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function Catalog() {
  const router = useRouter();
  const searchInput = useRef<HTMLInputElement>(null);
  const [searchReady, setSearchReady] = useState(false);
  const [filters, setFilters] = useState(emptyFilters);
  const { query, category } = filters;
  const [size, setSize] = useState<IconSize>(24);
  const [variant, setVariant] = useState<IconVariant>("refined");

  useEffect(() => {
    function readLocation() {
      const params = new URLSearchParams(window.location.search);
      setFilters(readFilters(params));
      setVariant(parseIconVariant(params.get("style")));
      setSize(parseIconSize(params.get("size")));
    }
    readLocation();
    setSearchReady(true);
    window.addEventListener("popstate", readLocation);
    return () => window.removeEventListener("popstate", readLocation);
  }, []);

  function change(nextFilters = filters, nextSize = size, nextVariant = variant) {
    setFilters(nextFilters);
    setSize(nextSize);
    setVariant(nextVariant);
    window.history.replaceState(null, "", catalogHref(iconParams(nextSize, nextVariant, nextFilters)));
  }

  function clearFilters() {
    change(emptyFilters);
    searchInput.current?.focus();
  }

  const results = searchIcons(query, category);
  const filled = variant === "filled";
  const primary = filled ? results.filter(hasFilledArtwork) : results;
  const fallback = filled ? results.filter((icon) => !hasFilledArtwork(icon)) : [];
  const params = iconParams(size, variant, filters);
  const filtered = !!query || category !== "all";

  return (
    <section aria-label="Icon catalog">
      <div className="catalog-controls">
        <div className="arc-search">
          <SearchField
            ref={searchInput}
            label="Search icons"
            placeholder={searchReady ? "Search" : "Loading…"}
            disabled={!searchReady}
            value={query}
            maxLength={queryLimit}
            spellCheck={false}
            autoComplete="off"
            onValueChange={(value) => change({ ...filters, query: value })}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing || event.key !== "Enter") return;
              const first = primary[0] ?? fallback[0];
              if (first) router.push(iconHref(first.name, params));
            }}
          />
        </div>
        <Select
          label="Category"
          value={category}
          options={categoryOptions}
          onValueChange={(value) => change({ ...filters, category: value })}
        />
        <SegmentedControl
          className="arc-segments"
          label="Icon style"
          options={variantOptions}
          value={variant}
          fullWidth
          onValueChange={(value) => change(filters, size, parseIconVariant(value))}
        />
        <SegmentedControl
          className="arc-segments"
          label="Icon size"
          options={sizeOptions}
          value={String(size)}
          fullWidth
          onValueChange={(value) => change(filters, parseIconSize(value))}
        />
      </div>
      <div className="catalog-summary">
        <p className="result-count" role="status">
          {filled ? `${primary.length} Filled · ${fallback.length} Refined only` : `${results.length} ${results.length === 1 ? "icon" : "icons"}`}
        </p>
        {filtered && results.length > 0 && <Button type="button" size="sm" variant="ghost" onClick={clearFilters}>Clear filters</Button>}
      </div>
      {primary.length > 0 && <IconGrid icons={primary} size={size} variant={variant} params={params} />}
      {fallback.length > 0 && (
        <>
          <div className="refined-alternatives">
            <h3>{primary.length ? "Refined only" : "No Filled match"}</h3>
            <p>{primary.length ? "These icons don’t have a Filled drawing yet." : "Available in Refined instead."}</p>
          </div>
          <IconGrid icons={fallback} size={size} variant="refined" params={params} />
        </>
      )}
      {!results.length && (
        <EmptyState
          icon={<Icon name="search" size={24} />}
          className="catalog-empty"
          title="No matching icons"
          description="Try a shorter name or a keyword like “mail” or “folder”."
          action={<Button type="button" variant="secondary" className="arc-action" onClick={clearFilters}>Clear filters</Button>}
        />
      )}
    </section>
  );
}
