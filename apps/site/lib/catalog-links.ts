import { categories, type IconSize, type IconVariant } from "./catalog";

export type Filters = { query: string; category: string };

export const emptyFilters: Filters = { query: "", category: "all" };
export const queryLimit = 80;

export function readFilters(params: URLSearchParams): Filters {
  const category = params.get("category");
  return {
    query: (params.get("q") ?? "").slice(0, queryLimit),
    category: categories.find(({ id }) => id === category)?.id ?? "all",
  };
}

export function iconParams(size: IconSize, variant: IconVariant, filters = emptyFilters) {
  const params = new URLSearchParams();
  if (size !== 24) params.set("size", String(size));
  if (variant === "filled") params.set("style", variant);
  if (filters.query) params.set("q", filters.query);
  if (filters.category !== "all") params.set("category", filters.category);
  return params;
}

export const catalogAnchor = "/#catalog";

export function catalogHref(params: URLSearchParams) {
  return `/${params.size ? `?${params}` : ""}#catalog`;
}

export function iconHref(name: string, params: URLSearchParams) {
  return `/icons/${name}/${params.size ? `?${params}` : ""}`;
}
