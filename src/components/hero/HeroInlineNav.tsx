"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { contactCta, isActivePath, mainNav } from "../../lib/navigation";
import ThemeToggle from "../ui/ThemeToggle";

/**
 * Desktop links inside the hero (context file §4.1): there is no menu bar.
 * AI Lab · Courses · TV · Blog · Portfolio, then Let's Connect and the theme
 * toggle. The current section is underlined and marked aria-current.
 */
export default function HeroInlineNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Primary" className="ch-inline-nav">
      {mainNav.map((l) => (
        <Link key={l.href} href={l.href} className="ch-nl" aria-current={isActivePath(pathname, l.href) ? "page" : undefined}>
          {l.label}
        </Link>
      ))}
      <Link href={contactCta.href} className="inline-flex items-center gap-1 text-[15px] font-semibold text-primary hover:underline">
        {contactCta.label}
        <ArrowUpRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
      </Link>
      <ThemeToggle className="w-9 h-9 border border-line bg-card" />
    </nav>
  );
}
