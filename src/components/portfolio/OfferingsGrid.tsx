"use client";

import { useState } from "react";
import type { Offering, Segment } from "../../lib/portfolio";
import OfferingCard, { FilterPills } from "../offerings/OfferingCard";

// Workshop / solution cards with filter pills. By default the filters are
// the cards' own categories, so adding a category adds a pill. With
// `segmentFilters` (training profiles) they are who a course is for plus
// Code / No-code, read from the course's segments and category; a pill
// only shows when at least one card matches it.

export const segmentLabels: Record<Segment, string> = {
  corporates: "Corporates",
  colleges: "Colleges",
  schools: "Schools",
};

type Filter = { key: string; label: string; match: (o: Offering) => boolean };

const segmentFilterList: Filter[] = [
  ...(Object.keys(segmentLabels) as Segment[]).map((s) => ({
    key: s,
    label: segmentLabels[s],
    match: (o: Offering) => !!o.segments?.includes(s),
  })),
  // "Tech + non-tech" courses cover both.
  { key: "code", label: "Code", match: (o) => o.category === "Technical" || o.category === "Tech + non-tech" },
  { key: "no-code", label: "No-code", match: (o) => o.category === "Non-technical" || o.category === "Tech + non-tech" },
];

export default function OfferingsGrid({ items, segmentFilters = false }: { items: Offering[]; segmentFilters?: boolean }) {
  const filters: Filter[] = segmentFilters
    ? segmentFilterList.filter((f) => items.some(f.match))
    : [...new Set(items.map((o) => o.category))].map((c) => ({ key: c, label: c, match: (o) => o.category === c }));
  const [filter, setFilter] = useState<string | null>(null);
  const active = filters.find((f) => f.key === filter);

  return (
    <>
      {filters.length > 1 && (
        <FilterPills
          className="mb-7 justify-center"
          label={segmentFilters ? "Filter courses" : undefined}
          options={[{ key: null, label: "All" }, ...filters.map((f) => ({ key: f.key, label: f.label }))]}
          active={filter}
          onSelect={setFilter}
        />
      )}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {items
          .filter((o) => !active || active.match(o))
          .map((o) => (
            <OfferingCard key={o._key} o={o} showSegments={segmentFilters} />
          ))}
      </div>
    </>
  );
}
