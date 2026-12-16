import { ImageResponse } from "next/og";
import { BrandMark } from "@/components/brand";
import { Icon } from "@/components/icon";
import { categories, findIcon, icons } from "@/lib/catalog";
import { cardSize } from "@/lib/site-metadata";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return ["home.png", "docs.png", ...icons.map(({ name }) => `icon-${name}.png`)].map((card) => ({ card }));
}

// The first-party paths stay live: redrawing an icon updates its card at build time.
function Drawing({ name }: { name: string }) {
  return (
    <div style={{ display: "flex", width: 384, height: 384 }}>
      <svg width={384} height={384} viewBox="0 0 384 384" style={{ position: "absolute" }}>
        {Array.from({ length: 25 }, (_, index) => (
          <path key={index} d={`M${index * 16} 0v384 M0 ${index * 16}h384`} stroke={index % 6 ? "#eeeae2" : "#d9d4ca"} />
        ))}
      </svg>
      <Icon name={name} size={384} />
    </div>
  );
}

export async function GET(_: Request, { params }: { params: Promise<{ card: string }> }) {
  const { card } = await params;
  const docs = card === "docs.png";
  const icon = findIcon(/^icon-([a-z0-9-]+)\.png$/.exec(card)?.[1] ?? "");
  if (!icon && !docs && card !== "home.png") return new Response(null, { status: 404 });
  const category = categories.find(({ id }) => id === icon?.category)?.label;
  const title = icon?.name ?? (docs ? "Documentation" : "Icons for real interfaces.");
  return new ImageResponse(
    <div style={{
      width: "100%", height: "100%", padding: 72, display: "flex",
      backgroundColor: "#faf8f4", color: "#24231f", alignItems: "center", justifyContent: "space-between",
    }}>
      <div style={{ width: 630, height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", fontSize: 44, letterSpacing: "-2px" }}>
          <span style={{ display: "flex", color: "#a8331b", marginRight: 14 }}><BrandMark /></span>Rivcurve
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontSize: 28, color: "#a8331b", marginBottom: 20 }}>{category ?? (docs ? "Getting started" : "Open source")}</span>
          <span style={{ fontSize: icon || docs ? Math.min(92, 1060 / title.length) : 88, lineHeight: 1.08, letterSpacing: "-0.035em" }}>
            {title}
          </span>
        </div>
        <span style={{ fontSize: 27, color: "#5a574f" }}>{icon ? "Refined  ·  24 × 24 grid" : "React  ·  SVG  ·  MIT"}</span>
      </div>
      <Drawing name={icon?.name ?? (docs ? "folder-open" : "shield-check")} />
    </div>,
    cardSize,
  );
}
