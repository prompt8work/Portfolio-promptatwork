"use client";

import { Search } from "lucide-react";
import { openSearch } from "./searchEvents";

/** Opens the site search panel. 44px on phones (context file §4.2). */
export default function SearchButton({ className = "" }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={openSearch}
      aria-label="Search the site"
      className={`w-11 h-11 rounded-full grid place-items-center border border-line bg-card text-ink ${className}`}
    >
      <Search className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
    </button>
  );
}
