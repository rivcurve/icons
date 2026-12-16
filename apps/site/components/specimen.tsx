"use client";

import Link from "next/link";
import { createElement, memo, useId, useMemo, useState } from "react";
import { drawingNodes } from "@/lib/drawing-nodes";
import { Button, ButtonLink } from "@/components/arc/button/button";
import { CopyButton } from "@/components/arc/copy-button/copy-button";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import { Icon } from "@/components/icon";
import { findIcon, iconArtwork, iconSizes, iconSvg, type IconRecord, type IconSize, type IconVariant } from "@/lib/catalog";
import { publishedReactExample } from "@/lib/published-icons.mjs";

export type Proof = {
  icon: IconRecord;
  variant: IconVariant;
  size: IconSize;
  href: string;
  onSize: (size: IconSize) => void;
  previous: () => void;
  next: () => void;
  index: number;
  total: number;
  mobile?: boolean;
};

const graduations = Array.from({ length: 25 }, (_, index) => index);
const points = [[0,0], [240,0], [0,240], [240,240]];
const lines = graduations.map(i => 'M' + 10*i + ' 0v240M0 ' + 10*i + 'h240').join('');
const ticks = graduations.map(i => {
  const offset = i*10, length = i % 6 ? 3 : 6;
  return 'M' + offset + ' 0v-' + length + 'M' + offset + ' 240v' + length
    + 'M0 ' + offset + 'h-' + length + 'M240 ' + offset + 'h' + length;
}).join('');

const Registration = memo(function Registration() {
  return <svg className="proof-registration" viewBox="0 0 240 240" fill="none" stroke="currentColor" strokeWidth="1">
    <path className="proof-lines" d={lines} />
    <path className="proof-ticks" d={ticks} />
    <path className="proof-axes" d="M-18 120H258 M120 -18V258" strokeDasharray="3 3" />
    {points.map(([x, y]) => <path key={x + ":" + y} d="M-7 0h14M0 -7v14" transform={`translate(${x} ${y})`} />)}
  </svg>;
});

type Construction = NonNullable<ReturnType<typeof drawingNodes>>;
const markerCache = new WeakMap<Construction, { arms: string; handles: string; nodes: string }>();

function markPaths(construction: Construction) {
  const ready = markerCache.get(construction);
  if (ready) return ready;
  const xy = (x: number, y: number) => `${Number(x.toFixed(4))} ${Number(y.toFixed(4))}`;
  const r = .155, d = 2 * r;
  const markers = {
    arms: construction.handles.map(([[x, y], [cx, cy]]) => `M${xy(x, y)}L${xy(cx, cy)}`).join(""),
    handles: construction.handles.map(([, [cx, cy]]) => `M${xy(cx-r, cy)}a${r} ${r} 0 1 0 ${d} 0a${r} ${r} 0 1 0 -${d} 0z`).join(""),
    nodes: construction.nodes.map(([x, y]) => `M${xy(x-.205, y-.205)}h.41v.41h-.41z`).join(""),
  };
  markerCache.set(construction, markers);
  return markers;
}

export const Plate = memo(function Plate({ name, variant, construction, grid = true }: {
  name: string; variant: IconVariant; construction?: Construction | null; grid?: boolean;
}) {
  const id = useId();
  const icon = findIcon(name);
  const drawing = icon && iconArtwork(icon, variant);
  const detail = grid && construction && markPaths(construction);
  return (
    <div className="proof-plate" aria-hidden="true">
      <div className="proof-drawing">
        {grid && <Registration />}
        {drawing && <svg className="proof-macro" viewBox="0 0 24 24" focusable="false">
          <defs><g id={id}>{drawing.shapes.map(({ tag, attrs }, i) => createElement(tag, { key: i, ...attrs }))}</g></defs>
          <use href={"#" + id} fill={drawing.svgAttrs.fill} fillRule={drawing.variant === "filled" ? "evenodd" : undefined}
            stroke={drawing.variant === "refined" ? drawing.svgAttrs.stroke : undefined}
            strokeWidth={drawing.variant === "refined" ? drawing.svgAttrs["stroke-width"] : undefined}
            strokeLinecap="round" strokeLinejoin="round" />
          {detail && <use href={"#" + id} className="proof-outline" strokeLinecap="round" strokeLinejoin="round" />}
        </svg>}
        {detail && <svg viewBox="0 0 24 24" className="proof-handles" focusable="false">
          <path className="proof-arms" d={detail.arms} stroke="currentColor" strokeWidth=".085" fill="none" />
          <path d={detail.handles} fill="currentColor" />
          <path d={detail.nodes} stroke="currentColor" strokeWidth=".11" fill="var(--surface)" />
        </svg>}
      </div>
    </div>
  );
});

const ordinal = (index: number) => String(index).padStart(3, "0");
export const Step = memo(function Step({ previous, next }: Pick<Proof, "previous" | "next">) {
  return <div className="proof-step">
    <Button type="button" variant="ghost" aria-label="Previous icon" onClick={previous}><Icon name="arrow-left" size={18} /></Button>
    <Button type="button" variant="ghost" aria-label="Next icon" onClick={next}><Icon name="arrow-right" size={18} /></Button>
  </div>;
});

const samples = iconSizes.map(value => ({ value: String(value), label: value + " px" }));
const SizeControls = memo(function SizeControls({ size, onSize }: Pick<Proof, "size" | "onSize">) {
  return <SegmentedControl className="arc-segments proof-samples" label="Icon size" options={samples} value={String(size)}
    fullWidth onValueChange={value => onSize(iconSizes.find(px => String(px) === value) ?? 24)} />;
});

export function ProofScale({ icon, variant, size, onSize }: Pick<Proof, "icon" | "variant" | "size" | "onSize">) {
  return <div className="proof-scale">
    <div className="proof-actual" role="img" aria-label={icon.name + " at " + size + " pixels"} data-actual-size={size}>
      <Icon name={icon.name} variant={variant} size={size} /><span>Actual size</span>
    </div>
    <SizeControls size={size} onSize={onSize} />
  </div>;
}

const ExportActions = memo(function ExportActions({ icon, variant, size, suspended }: Pick<Proof, "icon" | "variant" | "size"> & { suspended: boolean }) {
  const react = useMemo(() => publishedReactExample(icon.name, variant, size), [icon.name, variant, size]);
  const svg = useMemo(() => iconSvg(icon, size, variant), [icon, size, variant]);
  return <div className="proof-actions" inert={suspended || undefined} aria-hidden={suspended || undefined} key={icon.name + variant + size}>
    <CopyButton value={svg} label="Copy SVG" />
    {react && <CopyButton value={react} label="Copy React" />}
    <ButtonLink href={"data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg)} download={icon.name + ".svg"} variant="secondary">
      <Icon name="download" size={17} /><span className="only-reader">Download SVG</span>
    </ButtonLink>
  </div>;
});

export function Specimen({ icon, variant, size, href, onSize, previous, next, index, total, mobile, preview, pinned, unpin }: Proof & {
  preview?: Pick<Proof, "icon" | "variant" | "href" | "index">;
  pinned?: boolean;
  unpin?: () => void;
}) {
  const [inspect, setInspect] = useState(true);
  const visibleIcon = preview?.icon ?? icon;
  const visibleVariant = preview?.variant ?? variant;
  const construction = drawingNodes(iconArtwork(visibleIcon, visibleVariant).shapes);
  return <div className="proof" data-browsing={!!preview || undefined}>
    {!mobile && <div className="proof-toolbar" data-long={visibleIcon.name.length > 11 || undefined}>
      <h2><Link href={preview?.href ?? href} prefetch={false}>{visibleIcon.name} <Icon name="external-link" size={15} /></Link></h2>
      <span className="proof-ordinal">{ordinal((preview?.index ?? index) + 1)} / {ordinal(total)}</span>
      {total > 1 && <Step previous={previous} next={next} />}
    </div>}
    <Plate name={visibleIcon.name} variant={visibleVariant} construction={inspect ? construction : null} />
    <div className="proof-specs">
      <span>{visibleVariant === "filled" ? "Filled SVG · 24×24 grid" : "Refined · 24×24 grid"}</span>
      {construction && <Button variant="ghost" type="button" size="sm" aria-label="Path nodes" aria-pressed={inspect} onClick={() => setInspect(!inspect)}>
        <Icon name={inspect ? "eye-off" : "eye"} size={15} /> {inspect ? "Hide nodes" : "Show nodes"}
      </Button>}
    </div>
    <ProofScale icon={visibleIcon} variant={visibleVariant} size={size} onSize={onSize} />
    <ExportActions icon={icon} variant={variant} size={size} suspended={!!preview} />
    {!mobile && <div className="proof-mode">
      {preview ? "Click an icon to pin and export." : pinned ? <>
        <Icon name="lock" size={14} /><span>Pinned</span>
        <Button type="button" size="sm" variant="ghost" className="proof-unpin" onClick={unpin} aria-label="Unpin icon preview">Unpin</Button>
      </> : "Hover to preview. Click to pin."}
    </div>}
    {mobile && <Link href={href} prefetch={false} className="proof-details">Open icon page <Icon name="external-link" size={15} /></Link>}
  </div>;
}
