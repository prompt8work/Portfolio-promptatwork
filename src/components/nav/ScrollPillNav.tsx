"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search } from "lucide-react";
import { brand, contactCta, isActivePath, mainNav } from "../../lib/navigation";
import { openSearch } from "./searchEvents";

// Whether the page's circuit hero (data-hero) is on screen, from an
// IntersectionObserver. A page without a hero counts as "scrolled past".
let heroOnScreen = true;
function subscribe(onChange: () => void) {
  const hero = document.querySelector("[data-hero]");
  if (!hero) {
    heroOnScreen = false;
    onChange();
    return () => {};
  }
  heroOnScreen = true;
  const io = new IntersectionObserver(([entry]) => {
    heroOnScreen = entry.isIntersecting;
    onChange();
  });
  io.observe(hero);
  return () => io.disconnect();
}

/**
 * Desktop navigation once the hero has scrolled away (context file §4.1): a
 * floating glass pill, centred at the top. On pages without a circuit hero
 * it shows from the start. It is hidden from assistive tech and the tab
 * order while it is off screen; the hero's own links cover that state.
 * SiteChrome remounts it per route (key={pathname}) so it finds the new
 * page's hero.
 */
export default function ScrollPillNav() {
  const pathname = usePathname();
  const shown = useSyncExternalStore(subscribe, () => !heroOnScreen, () => false);

  return (
    <nav aria-label="Primary" className={`ch-pill ch-glass ${shown ? "is-on" : ""}`} aria-hidden={!shown} inert={!shown}>
      <Link href="/" aria-label={`${brand.name} home`} className="shrink-0">
        <Image src={brand.logo} alt="" aria-hidden="true" width={32} height={32} className="w-8 h-8 rounded-full" />
      </Link>
      {mainNav.map((l) => (
        <Link key={l.href} href={l.href} className="ch-nl text-sm!" aria-current={isActivePath(pathname, l.href) ? "page" : undefined}>
          {l.label}
        </Link>
      ))}
      <button type="button" onClick={openSearch} className="ch-pill-search" aria-label="Search the site (⌘K)">
        <Search className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
        <kbd className="font-mono text-[10px]">⌘K</kbd>
      </button>
      <Link href={contactCta.href} className="paw-btn paw-btn--primary paw-btn--sm rounded-full! h-9 whitespace-nowrap">
        {contactCta.label}
      </Link>
    </nav>
  );
}
