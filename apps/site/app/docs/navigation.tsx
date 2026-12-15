"use client";

import { useEffect, useState, type MouseEvent, type ReactNode } from "react";
import { Icon } from "@/components/icon";
import styles from "./docs.module.css";

const links = [
  { id: "overview", label: "Overview" },
  { id: "react", label: "Use React" },
  { id: "svg", label: "Use SVG" },
  { id: "vue", label: "Vue" },
  { id: "accessibility", label: "Accessibility" },
  { id: "releases", label: "What ships today" },
  { id: "contributing", label: "Contributing" },
] as const;

export function DocsJump({
  to,
  children,
  current,
  className,
}: {
  to: string;
  children: ReactNode;
  current?: boolean;
  className?: string;
}) {
  function focusDestination(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById(to);
    if (!target) return;
    const details = event.currentTarget.closest("details");
    if (details?.open) details.open = false;
    // Leave the native fragment action intact: it owns scrolling and Back/Forward.
    requestAnimationFrame(() => target.focus({ preventScroll: true }));
  }

  return <a href={`#${to}`} className={className} aria-current={current ? "location" : undefined} onClick={focusDestination}>{children}</a>;
}

export function DocsNavigation() {
  const [active, setActive] = useState("overview");

  useEffect(() => {
    const headings = links.map(({ id }) => document.getElementById(id)).filter((node) => node !== null);
    let frame = 0;
    function update() {
      frame = 0;
      const root = document.documentElement;
      const sticky = Number.parseFloat(getComputedStyle(root).scrollPaddingTop) || 96;
      const atEnd = window.scrollY + window.innerHeight >= root.scrollHeight - 2;
      const current = atEnd ? headings.at(-1) : headings.findLast((node) => node.getBoundingClientRect().top <= sticky + 16);
      setActive(current?.id ?? "overview");
    }
    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("hashchange", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("hashchange", schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const nav = (
    <nav aria-label="Documentation sections" className={styles.nav}>
      <ol>
        {links.map(({ id, label }, index) => (
          <li key={id}>
            <DocsJump to={id} current={active === id}>
              <span className={styles.navNumber} aria-hidden="true">{String(index).padStart(2, "0")}</span>
              {label}
            </DocsJump>
          </li>
        ))}
      </ol>
    </nav>
  );

  return (
    <aside className={styles.sidebar}>
      <div className={styles.desktopNav}><p className={styles.sidebarTitle}>In this guide</p>{nav}</div>
      <details className={styles.mobileNav}>
        <summary><Icon name="file-text" size={17} /><span>In this guide</span><Icon name="chevron-down" size={17} /></summary>
        {nav}
      </details>
    </aside>
  );
}
