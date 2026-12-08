"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, GraduationCap, House, Layers, Play, Search, Tv } from "lucide-react";
import { searchJumps } from "../../lib/navigation";
import { OPEN_SEARCH_EVENT, type SearchItem } from "./searchEvents";

const jumpIcon: Record<string, typeof House> = { "/": House, "/ai-lab": Layers, "/training": GraduationCap, "/videos": Tv, "/blog": FileText };
const kindIcon: Record<string, typeof House> = { Blog: FileText, Course: GraduationCap, "AI Lab": Layers, Video: Play };

type Row = { key: string; group: string; title: string; meta?: string; href: string; Icon: typeof House };

/**
 * Site search (context file §8): ⌘K / Ctrl+K anywhere, or any search button
 * (searchEvents.ts). Empty, it lists "Jump to" and "Recent"; typing searches
 * every post, course, AI Lab entry and video (/api/search-index, loaded on
 * first open). Built on <dialog>: focus stays inside, Esc closes, focus
 * returns to the opener. Arrow keys move, Enter opens.
 */
export default function SearchPalette() {
  const router = useRouter();
  const ref = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const [index, setIndex] = useState<SearchItem[] | null>(null);

  const show = useCallback(() => {
    setQuery("");
    setCursor(0);
    setOpen(true);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (ref.current?.open) setOpen(false);
        else show();
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_SEARCH_EVENT, show);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_SEARCH_EVENT, show);
    };
  }, [show]);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      inputRef.current?.focus();
    }
    if (!open && d.open) d.close();
    if (open && index === null) {
      fetch("/api/search-index")
        .then((r) => (r.ok ? r.json() : []))
        .then((items: SearchItem[]) => setIndex(items))
        .catch(() => setIndex([]));
    }
  }, [open, index]);

  const rows = useMemo<Row[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return [
        ...searchJumps.map((j) => ({ key: j.href, group: "Jump to", title: j.label, meta: j.description, href: j.href, Icon: jumpIcon[j.href] ?? House })),
        ...(index ?? [])
          .filter((i) => i.recent)
          .map((i) => ({ key: `r-${i.href}-${i.title}`, group: "Recent", title: i.title, meta: [i.kind, i.meta].filter(Boolean).join(" · "), href: i.href, Icon: kindIcon[i.kind] ?? FileText })),
      ];
    }
    const words = q.split(/\s+/);
    const match = (text: string) => words.every((w) => text.toLowerCase().includes(w));
    return [
      ...searchJumps
        .filter((j) => match(`${j.label} ${j.description}`))
        .map((j) => ({ key: j.href, group: "Jump to", title: j.label, meta: j.description, href: j.href, Icon: jumpIcon[j.href] ?? House })),
      ...(index ?? [])
        .filter((i) => match(`${i.title} ${i.kind} ${i.meta ?? ""}`))
        .slice(0, 30)
        .map((i) => ({ key: `${i.href}-${i.title}`, group: i.kind, title: i.title, meta: i.meta, href: i.href, Icon: kindIcon[i.kind] ?? FileText })),
    ];
  }, [query, index]);

  const go = (row: Row | undefined) => {
    if (!row) return;
    setOpen(false);
    router.push(row.href);
  };

  useEffect(() => {
    document.getElementById(`${listId}-${cursor}`)?.scrollIntoView({ block: "nearest" });
  }, [cursor, listId]);

  let lastGroup = "";
  return (
    <dialog
      ref={ref}
      className="ch-palette"
      aria-label="Search the site"
      onClose={() => setOpen(false)}
      onClick={(e) => {
        if (e.target === ref.current) setOpen(false);
      }}
    >
      <div className="flex items-center gap-3 px-[18px] h-[60px] border-b border-line text-muted">
        <Search className="w-5 h-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setCursor(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setCursor((c) => Math.min(c + 1, rows.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setCursor((c) => Math.max(c - 1, 0));
            } else if (e.key === "Enter") {
              e.preventDefault();
              go(rows[cursor]);
            }
          }}
          placeholder="Search or jump to…"
          aria-label="Search the site"
          role="combobox"
          aria-expanded="true"
          aria-controls={listId}
          aria-activedescendant={rows[cursor] ? `${listId}-${cursor}` : undefined}
          autoComplete="off"
          className="flex-1 min-w-0 h-full bg-transparent outline-none text-[17px] text-ink placeholder:text-muted"
        />
        <kbd className="font-mono text-[10px] border border-line rounded-md px-1.5 py-0.5">ESC</kbd>
      </div>

      <ul id={listId} role="listbox" aria-label="Results" className="m-0 list-none max-h-[min(420px,60vh)] overflow-y-auto p-2">
        {rows.length === 0 && (
          <li className="px-3 py-7 text-center text-sm text-muted">{index === null ? "Loading…" : `No results for “${query}”.`}</li>
        )}
        {rows.map((r, i) => {
          const header = r.group !== lastGroup ? r.group : null;
          lastGroup = r.group;
          return (
            <li key={r.key} role="presentation">
              {header && (
                <div className="px-2.5 pt-2.5 pb-1.5 font-mono text-[10.5px] tracking-[0.05em] uppercase text-muted" aria-hidden="true">
                  {header}
                </div>
              )}
              <div
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === cursor}
                onMouseMove={() => setCursor(i)}
                onClick={() => go(r)}
                className={`flex items-center gap-3 px-2.5 py-2 rounded-xl cursor-pointer ${i === cursor ? "bg-[color-mix(in_srgb,var(--accent-blue)_10%,transparent)]" : ""}`}
              >
                <span className="w-9 h-9 shrink-0 rounded-[10px] grid place-items-center border border-line bg-canvas text-primary">
                  <r.Icon className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[14.5px] font-medium truncate">{r.title}</span>
                  {r.meta && <span className="block text-[12.5px] text-muted truncate">{r.meta}</span>}
                </span>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="flex gap-[18px] px-[18px] py-2.5 border-t border-line font-mono text-[10px] tracking-[0.05em] text-muted" aria-hidden="true">
        <span>↑↓ MOVE</span>
        <span>↵ OPEN</span>
        <span>⌘K ANYWHERE</span>
      </div>
    </dialog>
  );
}
