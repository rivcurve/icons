import Link from "next/link";
import { Icon } from "@/components/icon";
import type { IconRecord, IconSize, IconVariant } from "@/lib/catalog";
import { iconHref } from "@/lib/catalog-links";

export function IconGrid({ icons, size, variant, params }: {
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
