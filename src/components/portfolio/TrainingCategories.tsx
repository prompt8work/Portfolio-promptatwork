"use client";

import Link from "next/link";
import { useState } from "react";
import type { PortfolioProfile, Segment } from "../../lib/portfolio";
import { FilterPills } from "../offerings/OfferingCard";
import { segmentLabels } from "./OfferingsGrid";
import { trainingPath } from "../../lib/trainings";
import { pill, toneBar, whyIcons } from "./TrainingSections";
import { card, muted } from "./ui";

// "What I train": equal-height cards, each with a tone bar, title,
// description, segment pills and a Code / Low-code / No-code pill. The
// segment toggles above highlight the matching cards and dim the rest
// (nothing is hidden, so the grid never jumps).

type Items = NonNullable<NonNullable<PortfolioProfile["trainingCategories"]>["items"]>;

export default function TrainingCategories({ items }: { items: Items }) {
  const [segment, setSegment] = useState<Segment | null>(null);
  const used = (Object.keys(segmentLabels) as Segment[]).filter((s) => items.some((c) => c.segments?.includes(s)));

  return (
    <>
      {used.length > 1 && (
        <FilterPills
          className="mb-7 justify-center"
          label="Highlight categories for"
          options={[{ key: null, label: "All" }, ...used.map((s) => ({ key: s, label: segmentLabels[s] }))]}
          active={segment}
          onSelect={(k) => setSegment(k as Segment | null)}
        />
      )}
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-3 xl:grid-cols-5">
        {items.map((c) => {
          const dim = !!segment && !c.segments?.includes(segment);
          const Icon = c.icon ? whyIcons[c.icon] : null;
          return (
            <li
              key={c._key}
              className={`${card} relative flex flex-col overflow-hidden p-5 pt-6 transition-opacity duration-200 ${dim ? "opacity-40" : ""}`}
            >
              <span aria-hidden className={`absolute inset-x-0 top-0 h-1 ${toneBar[c.tone ?? "cyan"]}`} />
              {Icon && <Icon aria-hidden className="mb-3 h-5 w-5 text-primary" />}
              <h3 className="mb-2 text-[16.5px] leading-snug font-semibold text-ink">{c.title}</h3>
              {c.description && <p className={`mb-4 flex-1 text-[14px] ${muted}`}>{c.description}</p>}
              <div className="mt-auto flex flex-wrap gap-1.5">
                {c.segments?.map((s) => (
                  <span key={s} className={pill}>
                    {segmentLabels[s]}
                  </span>
                ))}
                {c.type && <span className={`${pill} border-primary/50 text-ink`}>{c.type}</span>}
              </div>
              {c.course?.slug && (
                <Link
                  href={trainingPath(c.course.slug)}
                  aria-label={`See the course: ${c.course.title}`}
                  className="mt-4 self-start text-[14px] font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  See the course →
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
