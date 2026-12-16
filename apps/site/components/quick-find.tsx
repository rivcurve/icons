"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Icon } from "@/components/icon";
import { Button } from "@/components/arc/button/button";
import { CommandPalette } from "@/components/arc/command-palette/command-palette";
import { Dialog, DialogContent, DialogTrigger } from "@/components/arc/dialog/dialog";
import { Kbd } from "@/components/arc/kbd/kbd";
import { categories, findIcon, searchIcons } from "@/lib/catalog";
import { catalogHref, iconHref, queryLimit } from "@/lib/catalog-links";

const suggestions = ["search", "folder-open", "user-check", "download", "git-branch", "chart-pie"];
const categoryNames = new Map(categories.map(({ id, label }) => [id, label]));

export function QuickFind() {
  const pathname = usePathname();
  const router = useRouter();
  const opener = useRef<HTMLElement | null>(null);
  const destination = useRef("");
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const search = query.trim();
  const { items, total } = useMemo(() => {
    const matches = search ? searchIcons(search).map(({ name }) => name) : suggestions;
    return {
      items: matches.slice(0, 6).map((id) => ({
        id, label: id,
        description: categoryNames.get(findIcon(id)?.category ?? ""),
        group: search ? "Matches" : "Suggested icons",
        icon: <Icon name={id} size={20} />,
      })),
      total: matches.length,
    };
  }, [search]);
  const params = new URLSearchParams(search && total ? { q: search } : {});

  function changeOpen(next: boolean) {
    if (next) {
      opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      destination.current = "";
      setQuery("");
    }
    setOpen(next);
  }

  useEffect(() => {
    if (open) return;
    function keyboard(event: KeyboardEvent) {
      if (event.defaultPrevented || event.isComposing || event.altKey || event.shiftKey) return;
      const editable = event.target instanceof Element && event.target.closest("input, textarea, select, [contenteditable]");
      const modified = event.metaKey || event.ctrlKey;
      const shortcut = modified && event.key.toLowerCase() === "k";
      if (!shortcut && (modified || event.key !== "/" || editable)) return;
      event.preventDefault();
      changeOpen(true);
    }
    window.addEventListener("keydown", keyboard);
    return () => window.removeEventListener("keydown", keyboard);
  }, [open]);

  // Route transitions can finish before or after the dialog's exit animation.
  function focusResult() {
    const heading = document.querySelector<HTMLElement>("#content h1");
    if (heading && destination.current === `/icons/${heading.textContent}/`) {
      heading.focus();
      destination.current = "";
    }
  }

  useEffect(() => {
    if (!document.querySelector(".quick-dialog")) focusResult();
  }, [pathname]);

  function openIcon(id: string) {
    if (!findIcon(id)) return;
    const path = `/icons/${id}/`;
    destination.current = path;
    changeOpen(false);
    if (path !== window.location.pathname) router.push(iconHref(id, params));
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogTrigger asChild>
        <Button
          className="quick-trigger" variant="secondary" size="sm" type="button"
          aria-label="Quick search" aria-keyshortcuts="/ Control+k Meta+k"
        >
          <Icon name="search" size={17} />
          <span className="quick-label">Quick find</span>
          <Kbd keys="/" size="sm" aria-hidden="true" />
        </Button>
      </DialogTrigger>
      <DialogContent
        className="quick-dialog" title="Find an icon" aria-describedby={undefined}
        onEscapeKeyDown={(event) => { if (event.isComposing) event.preventDefault(); }}
        onCloseAutoFocus={(event) => {
          if (destination.current) {
            event.preventDefault();
            focusResult();
          } else if (opener.current?.isConnected && opener.current !== document.body) {
            event.preventDefault();
            opener.current.focus({ preventScroll: true });
          }
        }}
      >
        <CommandPalette
          items={items} query={query} onQueryChange={setQuery} maxLength={queryLimit}
          autoFocus label="Search names or keywords" placeholder="Name or keyword"
          onSelect={({ id }) => openIcon(id)}
        />
        <div className="quick-foot">
          <a className="text-link" href={catalogHref(params)} onClick={() => changeOpen(false)}>
            {search && total ? `View ${total === 1 ? "match" : `all ${total} matches`}` : "Browse all icons"}
            <Icon name="arrow-right" size={15} />
          </a>
          <span>↑ ↓ to select · Enter to open</span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
