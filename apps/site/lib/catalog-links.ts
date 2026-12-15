import type { IconSize, IconVariant } from "./catalog";

export function iconParams(size: IconSize, variant: IconVariant) {
  const params = new URLSearchParams();
  if (size !== 24) params.set("size", String(size));
  if (variant === "filled") params.set("style", variant);
  return params;
}

export const catalogAnchor = "/#catalog";

export function catalogHref(params: URLSearchParams) {
  return `/${params.size ? `?${params}` : ""}#catalog`;
}
