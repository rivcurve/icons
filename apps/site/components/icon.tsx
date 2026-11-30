import { createElement } from "react";
import { findIcon, iconArtwork, type IconVariant } from "@/lib/catalog";

export function Icon({
  name, size = 24, className, variant = "refined",
}: {
  name: string;
  size?: number;
  className?: string;
  variant?: IconVariant;
}) {
  const icon = findIcon(name);
  if (!icon) return null;
  const artwork = iconArtwork(icon, variant);
  const refined = artwork.variant === "refined" ? artwork.svgAttrs : undefined;

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={className}
      width={size}
      height={size}
      viewBox={artwork.svgAttrs.viewBox}
      fill={artwork.svgAttrs.fill}
      fillRule={artwork.variant === "filled" ? "evenodd" : undefined}
      stroke={refined?.stroke}
      strokeWidth={refined?.["stroke-width"]}
      strokeLinecap={refined ? "round" : undefined}
      strokeLinejoin={refined ? "round" : undefined}
    >
      {artwork.shapes.map(({ tag, attrs }, index) => createElement(tag, { key: index, ...attrs }))}
    </svg>
  );
}
