import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink } from "@/components/arc/button/button";
import { EmptyState } from "@/components/arc/empty-state/empty-state";
import { Icon } from "@/components/icon";
import { catalogAnchor } from "@/lib/catalog-links";
import styles from "./not-found.module.css";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <div className="wrap">
      <EmptyState
        className={styles.missing}
        heading="h1"
        label="Error 404"
        icon={<span className={styles.number}>4<Icon name="circle-help" size={120} />4</span>}
        title="Page not found"
        description="Search for an icon by name or browse the full collection."
        action={<>
          <ButtonLink href={catalogAnchor}>
            <Icon name="layout-grid" size={18} /> Browse icons
          </ButtonLink>
          <Link className="text-link" href="/docs/">Read the docs <Icon name="arrow-right" size={16} /></Link>
        </>}
      />
    </div>
  );
}
