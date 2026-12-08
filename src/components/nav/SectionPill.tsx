"use client";

import { useEffect, useState } from "react";
import { ChevronUp } from "lucide-react";
import Sheet from "./Sheet";

type Row = { id: string; n: string; label: string; short: string };

/**
 * Home on phones and tablets (context file §4.2, §8): a pill above the tab
 * bar shows where you are ("02 / 07 · COURSES") and opens the "Jump to a
 * section" sheet. Sections are the RailSection elements on the page
 * (data-rail-section), so the list always matches what is rendered.
 */
export default function SectionPill({ topShort, topLabel, total }: { topShort: string; topLabel: string; total: number }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [current, setCurrent] = useState(0);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>("[data-rail-section]")];
    // Reading the rendered sections once on mount; there is no external store to subscribe to.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRows([
      { id: "top", n: "00", label: topLabel, short: topShort },
      ...els.map((el) => ({
        id: el.id,
        n: el.dataset.railSection ?? "",
        label: el.dataset.railLabel ?? "",
        short: el.dataset.railShort ?? "",
      })),
    ]);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setCurrent(els.indexOf(e.target as HTMLElement) + 1);
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    els.forEach((el) => io.observe(el));
    const onScroll = () => {
      if (window.scrollY < 200) setCurrent(0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [topLabel, topShort]);

  const now = rows[current];
  const totalNN = String(total).padStart(2, "0");

  function jump(i: number) {
    setOpen(false);
    setCurrent(i);
    const behavior: ScrollBehavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    requestAnimationFrame(() => document.getElementById(rows[i].id)?.scrollIntoView({ behavior, block: "start" }));
  }

  if (!rows.length) return null;
  return (
    <>
      <button
        type="button"
        className="ch-secpill ch-glass"
        aria-haspopup="dialog"
        aria-label={`Jump to a section. Now: ${now?.label || now?.short}`}
        onClick={() => setOpen(true)}
      >
        <span className="w-3 h-3 rounded-[3px] bg-linear-to-br from-accent-blue to-accent-violet" aria-hidden="true" />
        <span aria-hidden="true">
          {now?.n} / {totalNN} · {now?.short}
        </span>
        <ChevronUp className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title="Jump to a section">
        <ul className="ch-jump">
          {rows.map((r, i) => (
            <li key={r.id}>
              <button type="button" onClick={() => jump(i)} aria-current={i === current ? "true" : undefined}>
                <span className="ch-jump-node" aria-hidden="true" />
                <span className="font-mono text-[11px] text-muted w-5">{r.n}</span>
                {r.label}
              </button>
            </li>
          ))}
        </ul>
      </Sheet>
    </>
  );
}
