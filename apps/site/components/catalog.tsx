"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type PointerEvent } from "react";
import { Dialog, DialogContent } from "@/components/arc/dialog/dialog";
import { drawingNodes } from "@/lib/drawing-nodes";
import { createHoverPreview, type HoverPreview } from "@/lib/hover-preview";
import { Plate, Specimen, Step, type Proof } from "@/components/specimen";
import { Icon } from "@/components/icon";
import { EmptyState } from "@/components/arc/empty-state/empty-state";
import { Button } from "@/components/arc/button/button";
import { SearchField } from "@/components/arc/search-field/search-field";
import { Select } from "@/components/arc/select/select";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import {
  categories, iconArtwork, hasFilledArtwork, iconSizes, type IconRecord, parseIconSize, parseIconVariant, searchIcons, searchSuggestions, variantOptions,
  type IconSize, type IconVariant,
} from "@/lib/catalog";
import { catalogHref, emptyFilters, iconHref, iconParams, queryLimit, readFilters } from "@/lib/catalog-links";

const sizeOptions = iconSizes.map((size) => ({ value: String(size), label: `${size} px` }));
const categoryOptions = [{ value: "all", label: "All categories" }, ...categories.map(({ id, label }) => ({ value: id, label }))];

function DesktopProof({ hover, proof, pinned, order, byName, variant, params, unpin }: {
  hover: HoverPreview;
  proof: Proof;
  pinned: boolean;
  order: IconRecord[];
  byName: Map<string, number>;
  variant: IconVariant;
  params: URLSearchParams;
  unpin: () => void;
}) {
  const name = useSyncExternalStore(hover.subscribe, hover.get, hover.server);
  const index = pinned || !name ? undefined : byName.get(name);
  const icon = index === undefined ? undefined : order[index];
  const preview = icon && index !== undefined ? {
    icon,
    index,
    variant: variant === "filled" && hasFilledArtwork(icon) ? "filled" as const : "refined" as const,
    href: iconHref(icon.name, params),
  } : undefined;
  return <Specimen {...proof} pinned={pinned} unpin={unpin} preview={preview} />;
}

export function Catalog() {
  const router = useRouter();
  const [selection, setSelection] = useState("compass");
  const [named, setNamed] = useState(false);
  const [hover] = useState(createHoverPreview);
  const [pinned, setPinned] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const trigger = useRef<HTMLElement | null>(null);
  const canHover = useRef(false);
  const keyboardFocused = useRef(false);
  const searchInput = useRef<HTMLInputElement>(null);
  const [searchReady, setSearchReady] = useState(false);
  const [filters, setFilters] = useState(emptyFilters);
  const { query, category } = filters;
  const [size, setSize] = useState<IconSize>(24);
  const [variant, setVariant] = useState<IconVariant>("refined");

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 901px)");
    const pointer = window.matchMedia("(min-width: 901px) and (hover: hover) and (pointer: fine)");
    function syncPointer() {
      canHover.current = pointer.matches;
      if (!canHover.current) hover.clear();
      if (desktop.matches) setSheetOpen(false);
    }
    function readLocation() {
      const params = new URLSearchParams(window.location.search);
      hover.clear();
      setFilters(readFilters(params));
      setVariant(parseIconVariant(params.get("style")));
      setSize(parseIconSize(params.get("size")));
    }
    function preferFocus(event: FocusEvent) {
      const element = event.target;
      keyboardFocused.current = element instanceof HTMLElement && element.matches(":focus-visible")
        && !!element.closest(".index-grid, .specimen-inspector");
      if (keyboardFocused.current) hover.clear();
    }
    syncPointer();
    readLocation();
    setSearchReady(true);
    desktop.addEventListener("change", syncPointer);
    pointer.addEventListener("change", syncPointer);
    window.addEventListener("popstate", readLocation);
    document.addEventListener("focusin", preferFocus);
    return () => {
      window.removeEventListener("popstate", readLocation);
      desktop.removeEventListener("change", syncPointer);
      pointer.removeEventListener("change", syncPointer);
      document.removeEventListener("focusin", preferFocus);
      hover.clear();
    };
  }, [hover]);

  function change(nextFilters = filters, nextSize = size, nextVariant = variant) {
    if (filters !== nextFilters || nextVariant !== variant) {
      hover.clear();
      setPinned(false);
      setSelection(nextFilters.query || nextFilters.category !== "all" || nextVariant === "filled" ? "" : "compass");
    }
    setFilters(nextFilters);
    setSize(nextSize);
    setVariant(nextVariant);
    window.history.replaceState(null, "", catalogHref(iconParams(nextSize, nextVariant, nextFilters)));
  }

  function clearFilters() {
    change(emptyFilters);
    searchInput.current?.focus();
  }

  const filled = variant === "filled";
  const { results, primary, fallback, ordered, byName } = useMemo(() => {
    const results = searchIcons(query, category);
    const primary = filled ? results.filter(hasFilledArtwork) : results;
    const fallback = filled ? results.filter((icon) => !hasFilledArtwork(icon)) : [];
    const ordered = filled ? [...primary, ...fallback] : results;
    return { results, primary, fallback, ordered, byName: new Map(ordered.map((icon, i) => [icon.name, i])) };
  }, [query, category, filled]);
  const suggestions = useMemo(() => results.length ? [] : searchSuggestions(query, category), [results.length, query, category]);
  const params = iconParams(size, variant, filters);
  const filtered = !!query || category !== "all";
  const selectedIndex = byName.get(selection) ?? 0;
  const current = ordered[selectedIndex];
  const style = current && filled && hasFilledArtwork(current) ? "filled" : "refined";

  function pointerPreview(event: PointerEvent<HTMLDivElement>) {
    if (!canHover.current || keyboardFocused.current || pinned || event.buttons !== 0 || event.pointerType !== "mouse") return;
    const target = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[data-preview-name]") : null;
    const name = target?.dataset.previewName;
    if (name && name !== current?.name) hover.point(name);
    else hover.clear();
  }

  function inspect(name: string, opener?: HTMLElement) {
    hover.clear();
    setSelection(name);
    setPinned(true);
    if (opener && window.matchMedia("(max-width: 900px)").matches) {
      trigger.current = opener;
      setSheetOpen(true);
    }
  }

  function unpin() {
    const focusedByKeyboard = document.activeElement?.matches(":focus-visible");
    setPinned(false);
    // The Unpin button disappears. Restore an actual item for keyboard users.
    if (focusedByKeyboard && current) {
      document.querySelector<HTMLAnchorElement>(`.index-grid a[data-preview-name="${CSS.escape(current.name)}"]`)?.focus({ preventScroll: true });
    }
  }

  function step(offset: number) {
    const next = ordered[(selectedIndex + offset + ordered.length) % ordered.length];
    if (next) inspect(next.name);
  }

  function grid(list: IconRecord[], drawing: IconVariant) {
    return <ul className="index-grid" data-names={named || undefined} aria-label={drawing === "filled" ? "Filled icons" : "Refined icons"}>
      {list.map(({ name }) => (
        <li key={name}>
          <Link href={iconHref(name, params)} prefetch={false} aria-label={name}
            aria-current={current?.name === name || undefined}
            data-preview-name={name}
            tabIndex={current?.name === name ? 0 : -1}
            onClick={event => {
              if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.button !== 0) return;
              event.preventDefault();
              inspect(name, event.currentTarget);
            }}
            onKeyDown={event => {
              if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
              const link = event.currentTarget;
              if (event.key === " ") {
                event.preventDefault();
                inspect(name, link);
                return;
              }
              const row = link.closest("ul");
              if (!row || !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
              event.preventDefault();
              const columns = getComputedStyle(row).gridTemplateColumns.split(" ").length;
              const all = Array.from(document.querySelectorAll<HTMLAnchorElement>(".index-grid a"));
              const index = all.indexOf(link);
              const to = event.key === "Home" ? 0 : event.key === "End" ? all.length - 1
                : index + (event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : event.key === "ArrowUp" ? -columns : columns);
              const next = all[Math.max(0, Math.min(to, all.length - 1))];
              if (next) {
                inspect(next.getAttribute("aria-label") ?? name);
                next.focus();
              }
            }}>
            <Icon name={name} size={size} variant={drawing} />
            <span aria-hidden="true">{name}</span>
          </Link>
        </li>
      ))}
    </ul>;
  }
  const proof = current ? {
    icon: current, size, variant: style as IconVariant, href: iconHref(current.name, params),
    onSize: (next: IconSize) => change(filters, next),
    index: selectedIndex, total: ordered.length,
    previous: () => step(-1), next: () => step(1),
  } : null;

  return (
    <>
    <div className="specimen-index">
      <div className="index-intro">
        <h1 aria-label="Rivcurve">Rivcur<span>ve</span></h1>
        <p>Open-source icons for React and SVG.</p>
        <Link className="start-link" href="/docs/">Get started <Icon name="arrow-right" size={16} /></Link>
        <a href="#examples" className="mobile-example">In use <Icon name="chevron-down" size={14} /></a>
        {current && <Button className="index-mini" type="button" variant="ghost" aria-label={"Inspect " + current.name}
          onClick={event => inspect(current.name, event.currentTarget)}><Plate name={current.name} variant={style} construction={drawingNodes(iconArtwork(current, style).shapes)} /></Button>}
      </div>
      <section id="catalog" className="index-results" aria-label="Icon catalog">
      <div className="catalog-controls">
        <div className="arc-search">
          <SearchField
            ref={searchInput}
            label="Search icons"
            placeholder={searchReady ? "Search icons" : "Loading…"}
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
      </div>
      <div className="catalog-summary">
        <p className="result-count" role="status">
          {filled ? primary.length + " Filled · " + fallback.length + " Refined only" : results.length + (results.length === 1 ? " icon" : " icons")}
        </p>
        {filtered && results.length > 0 && <Button type="button" size="sm" variant="ghost" onClick={clearFilters}>Clear filters</Button>}
        <Button type="button" size="sm" variant="ghost" className="name-view" aria-pressed={named} aria-label="Icon names" onClick={() => setNamed(!named)}>
          <Icon name={named ? "layout-grid" : "menu"} size={15} /><span>{named ? "Hide names" : "Show names"}</span>
        </Button>
        <SegmentedControl className="arc-segments index-sizes" label="Icon size" options={sizeOptions} value={String(size)}
          onValueChange={(value) => change(filters, parseIconSize(value))} />
      </div>
      <div onPointerOver={pointerPreview} onPointerLeave={hover.clear}>
        {primary.length > 0 && grid(primary, variant)}
        {fallback.length > 0 && (
          <>
            <div className="refined-alternatives">
              <h3>{primary.length ? "Refined only" : "No Filled match"}</h3>
              <p>{primary.length ? "These icons don’t have a Filled drawing yet." : "Available in Refined instead."}</p>
            </div>
            {grid(fallback, "refined")}
          </>
        )}
      </div>
      {!results.length && (
        <EmptyState
          icon={<Icon name="search" size={24} />}
          className="catalog-empty"
          title="No matching icons"
          description={suggestions.length ? "Try one of these names or keep typing." : "Try a shorter name or a keyword like “mail” or “folder”."}
          action={<div className="index-empty-actions">
            {suggestions.length > 0 && <div className="index-suggestions" role="group" aria-label="Suggested spellings">
              {suggestions.map(icon => (
                <Button key={icon.name} type="button" size="sm" variant="secondary"
                  onClick={() => { change({ ...filters, query: icon.name }); searchInput.current?.focus(); }}>
                  <Icon name={icon.name} size={17} variant={filled && hasFilledArtwork(icon) ? "filled" : "refined"} />
                  <span>{icon.name}</span>
                  {filled && !hasFilledArtwork(icon) && <small>Refined</small>}
                </Button>
              ))}
            </div>}
            <Button type="button" size="sm" variant={suggestions.length ? "ghost" : "secondary"} className="arc-action" onClick={clearFilters}>Clear filters</Button>
          </div>}
        />
      )}
      </section>
    </div>
    <aside className="specimen-inspector" aria-label="Selected icon">
      {proof ? <DesktopProof hover={hover} proof={proof} pinned={pinned} order={ordered} byName={byName}
        variant={variant} params={params} unpin={unpin} />
        : <div className="proof-empty"><Plate name="search" variant="refined" /></div>}
    </aside>
    <Dialog open={sheetOpen} onOpenChange={setSheetOpen}>
      {proof && <DialogContent title={current.name} className="mobile-proof" aria-describedby={undefined}
        headerActions={proof.total > 1 ? <Step previous={proof.previous} next={proof.next} /> : null}
        onCloseAutoFocus={event => {
          if (trigger.current?.isConnected) {
            event.preventDefault();
            trigger.current.focus({ preventScroll: true });
          }
        }}>
        <Specimen {...proof} mobile />
      </DialogContent>}
    </Dialog>
    </>
  );
}
