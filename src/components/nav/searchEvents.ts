// The site search panel (nav/SearchPalette.tsx) lives once in the root
// layout. Anything else opens it by dispatching this event, so search
// buttons can sit anywhere without sharing React state.
export const OPEN_SEARCH_EVENT = "paw:open-search";

export function openSearch() {
  window.dispatchEvent(new CustomEvent(OPEN_SEARCH_EVENT));
}

/** One entry in the search index (/api/search-index). */
export type SearchItem = { kind: string; title: string; href: string; meta?: string; recent?: boolean };
