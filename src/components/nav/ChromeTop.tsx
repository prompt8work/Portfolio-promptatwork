"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { brand } from "../../lib/navigation";
import SearchButton from "./SearchButton";
import { isStudio } from "./SiteChrome";

/**
 * The top of pages without a circuit hero (TV, Portfolio, posts, Contact…).
 * Desktop: room for the floating scroll pill. Phones: the logo row and
 * search, the same row a hero page has inside its hero. Not a bar: it
 * scrolls away with the page. Hidden by CSS when the page has a hero
 * (body:has([data-hero]), chrome.css).
 */
export default function ChromeTop() {
  const pathname = usePathname();
  if (isStudio(pathname)) return null;
  return (
    <div className="ch-chrome-top">
      <div className="ch-chrome-top-row">
        <Link href="/" className="flex items-center gap-2.5 text-lg font-semibold" aria-label={`${brand.name} home`}>
          <Image src={brand.logo} alt="" aria-hidden="true" width={32} height={32} className="w-8 h-8 rounded-[9px]" />
          <span>
            Prompt<span className="text-brand-accent">AtWork</span>
          </span>
        </Link>
        <SearchButton />
      </div>
    </div>
  );
}
