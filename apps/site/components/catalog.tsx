"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icon";
import { Button } from "@/components/arc/button/button";
import { SearchField } from "@/components/arc/search-field/search-field";
import { Select } from "@/components/arc/select/select";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import {
  categories, iconArtwork, iconSizes, parseIconSize, parseIconVariant, searchIcons, variantOptions,
  type IconSize, type IconVariant,
} from "@/lib/catalog";
import { catalogHref, iconParams } from "@/lib/catalog-links";

const sizeOptions = iconSizes.map((size) => ({ value: String(size), label: `${size} px` }));
const categoryOptions = [{ value: "all", label: "All categories" }, ...categories.map(({ id, label }) => ({ value: id, label }))];

export function Catalog() {
  const searchInput = useRef<HTMLInputElement>(null);
  const [searchReady, setSearchReady] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [size, setSize] = useState<IconSize>(24);
  const [variant, setVariant] = useState<IconVariant>("refined");

  useEffect(() => {
    function readLocation() {
      const params = new URLSearchParams(window.location.search);
      const selectedCategory = params.get("category");
      setQuery(params.get("q") ?? "");
      setCategory(categories.find(({ id }) => id === selectedCategory)?.id ?? "all");
      setVariant(parseIconVariant(params.get("style")));
      setSize(parseIconSize(params.get("size")));
    }

    readLocation();
    setSearchReady(true);
    window.addEventListener("popstate", readLocation);
    return () => window.removeEventListener("popstate", readLocation);
  }, []);

  function change(nextQuery: string, nextCategory: string, nextSize: IconSize, nextVariant = variant) {
    setQuery(nextQuery);
    setCategory(nextCategory);
    setSize(nextSize);
    setVariant(nextVariant);
    const params = iconParams(nextSize, nextVariant);
    if (nextQuery) params.set("q", nextQuery);
    if (nextCategory !== "all") params.set("category", nextCategory);
    window.history.replaceState(null, "", catalogHref(params));
  }

  function clearFilters() {
    change("", "all", size);
    searchInput.current?.focus();
  }

  const results = searchIcons(query, category);
  const detailParams = iconParams(size, variant);

  return (
    <section aria-label="Icon catalog">
      <div className="catalog-controls">
        <div className="arc-search">
          <SearchField
            ref={searchInput}
            label="Search icons"
            placeholder={searchReady ? "Search by name or keyword" : "Loading search…"}
            disabled={!searchReady}
            value={query}
            onValueChange={(value) => change(value, category, size)}
          />
        </div>
        <Select
          label="Category"
          value={category}
          options={categoryOptions}
          onValueChange={(value) => change(query, value, size)}
        />
        <SegmentedControl
          className="arc-segments"
          label="Icon style"
          options={variantOptions}
          value={variant}
          onValueChange={(value) => change(query, category, size, parseIconVariant(value))}
        />
        <SegmentedControl
          className="arc-segments"
          label="Icon size"
          options={sizeOptions}
          value={String(size)}
          onValueChange={(value) => change(query, category, parseIconSize(value))}
        />
      </div>
      <p className="result-count" role="status">{results.length} {results.length === 1 ? "icon" : "icons"}</p>
      {results.length ? (
        <ul className="catalog-grid">
          {results.map((icon) => {
            const { name } = icon;
            const artwork = iconArtwork(icon, variant);
            return (
              <li key={name}>
                <Link href={`/icons/${name}/${detailParams.size ? `?${detailParams}` : ""}`}>
                  <Icon name={name} size={size} variant={artwork.variant} />
                  <span>{name}</span>
                  {artwork.variant !== variant && <small>Refined only</small>}
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="catalog-empty"><p>No icons match your filters.</p><Button type="button" variant="secondary" className="arc-action" onClick={clearFilters}>Clear filters</Button></div>
      )}
    </section>
  );
}
