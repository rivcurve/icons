import type { Metadata } from "next";
import { isPublishedReactIcon } from "./published-icons.mjs";

// Always use the public origin, even when the static build is a branch preview.
export const siteOrigin = "https://rivcurve.pages.dev";
export const cardSize = { width: 1200, height: 630 };

export function pageMetadata(path: string, title: string, description: string, card: string, alt: string): Metadata {
  const url = new URL(path, siteOrigin);
  const image = { url: new URL("/share/" + card + ".png", siteOrigin), ...cardSize, alt };
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", siteName: "Rivcurve", url, title, description, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export function iconMetadata(name: string, paired: boolean) {
  const published = isPublishedReactIcon(name, "refined");
  const description = [
    `Preview the ${name} icon at 16, 20 and 24 px.`,
    published ? "Download the SVG or copy its Refined React component." : "Copy or download the SVG.",
    paired ? "Compare Refined and Filled." : "Open source under MIT.",
  ].join(" ");
  return pageMetadata(
    `/icons/${name}/`,
    `${name} icon for ${published ? "React and SVG" : "SVG"} · Rivcurve`,
    description, "icon-" + name, `${name} in the Rivcurve Refined style on a 24-unit grid`,
  );
}
