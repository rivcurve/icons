"use client";

import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { Select } from "@/components/arc/select/select";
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
const sectionOptions = links.map(({ id, label }) => ({ value: id, label }));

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
    // Leave the native fragment action intact: it owns scrolling and Back/Forward.
    requestAnimationFrame(() => target.focus({ preventScroll: true }));
  }

  return <a href={`#${to}`} className={className} aria-current={current ? "location" : undefined} onClick={focusDestination}>{children}</a>;
}

export function DocsNavigation() {
  const [active, setActive] = useState("overview");
  const [menuOpen, setMenuOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const nextSection = useRef<string | null>(null);

  function jumpWhenMenuCloses() {
    const id = nextSection.current;
    if (!id) return;
    nextSection.current = null;
    const target = document.getElementById(id);
    if (!target) return;
    requestAnimationFrame(() => {
      // Arc Select returns focus to the trigger after the menu's close animation.
      // Only then move to the heading so the next Tab starts in that section.
      if (window.location.hash !== `#${id}`) window.location.hash = id;
      else target.scrollIntoView({ block: "start" });
      target.focus({ preventScroll: true });
    });
  }

  useEffect(() => {
    const compact = window.matchMedia("(max-width: 760px)");
    function closeWideMenu(event: MediaQueryListEvent) {
      if (event.matches) return;
      nextSection.current = null;
      setMenuOpen(false);
    }
    compact.addEventListener("change", closeWideMenu);
    return () => compact.removeEventListener("change", closeWideMenu);
  }, []);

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
      <div className={styles.mobileNav} onFocusCapture={() => {
        if (document.activeElement === trigger.current) jumpWhenMenuCloses();
      }}>
        <span aria-hidden="true">Contents</span>
        <Select
          ref={trigger}
          label="Jump to section"
          open={menuOpen}
          onOpenChange={setMenuOpen}
          value={active}
          options={sectionOptions}
          onValueChange={(id) => {
            nextSection.current = id;
            setActive(id);
          }}
        />
      </div>
    </aside>
  );
}
