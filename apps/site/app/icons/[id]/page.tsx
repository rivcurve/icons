import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { iconMetadata } from "@/lib/site-metadata";
import { categories, findIcon, hasFilledArtwork, icons } from "@/lib/catalog";
import { IconDetailsContent } from "./icon-details-content";
import "../../catalog.css";
import "../../specimen.css";
import "./detail-desk.css";

type Properties = { params: Promise<{ id: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return icons.map(({ name }) => ({ id: name }));
}

export async function generateMetadata({ params }: Properties): Promise<Metadata> {
  const icon = findIcon((await params).id);
  if (!icon) notFound();
  return iconMetadata(icon.name, hasFilledArtwork(icon));
}

export default async function IconDetails({ params }: Properties) {
  const { id } = await params;
  const icon = findIcon(id);
  if (!icon) notFound();

  const category = categories.find(({ id }) => id === icon.category);

  return <IconDetailsContent icon={icon} categoryLabel={category?.label ?? icon.category} />;
}
