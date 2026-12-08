"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Briefcase, Ellipsis, FileText, GraduationCap, House, Layers, MessageCircle, Tv } from "lucide-react";
import { contactCta, isActivePath } from "../../lib/navigation";
import ThemeToggle from "../ui/ThemeToggle";
import ScrollPillNav from "./ScrollPillNav";
import SearchPalette from "./SearchPalette";
import Sheet from "./Sheet";

// Tabs on phones and tablets (context file §4.2). Blog, Portfolio and
// Let's Connect live under More, which is the active tab on their pages.
const tabs = [
  { href: "/", label: "Home", Icon: House },
  { href: "/training", label: "Courses", Icon: GraduationCap },
  { href: "/ai-lab", label: "AI Lab", Icon: Layers },
  { href: "/videos", label: "TV", Icon: Tv },
];
const more = [
  { href: "/blog", label: "Blog", Icon: FileText },
  { href: "/portfolio", label: "Portfolio", Icon: Briefcase },
  { href: contactCta.href, label: contactCta.label, Icon: MessageCircle },
];

/** Hidden on the embedded Sanity Studio, which has its own chrome. */
export const isStudio = (pathname: string) => pathname === "/studio" || pathname.startsWith("/studio/");

/**
 * The site's navigation now that there is no menu bar (context file §4):
 * the desktop scroll pill and site search (⌘K), and on phones and tablets
 * the bottom tab bar with its More sheet. Rendered once, in the root layout.
 */
export default function SiteChrome() {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  if (isStudio(pathname)) return null;

  const tabActive = tabs.find((t) => isActivePath(pathname, t.href))?.href;

  return (
    <>
      <ScrollPillNav key={pathname} />
      <SearchPalette />
      <nav aria-label="Primary" className="ch-tabbar ch-glass">
        {tabs.map(({ href, label, Icon }) => (
          <Link key={href} href={href} className="ch-tab" aria-current={tabActive === href ? "page" : undefined}>
            <Icon className="w-[22px] h-[22px]" strokeWidth={1.75} aria-hidden="true" />
            {label}
          </Link>
        ))}
        <button
          type="button"
          className="ch-tab"
          aria-haspopup="dialog"
          aria-current={tabActive ? undefined : "page"}
          onClick={() => setMoreOpen(true)}
        >
          <Ellipsis className="w-[22px] h-[22px]" strokeWidth={1.75} aria-hidden="true" />
          More
        </button>
      </nav>
      <Sheet open={moreOpen} onClose={() => setMoreOpen(false)} title="More">
        <ul className="m-0 p-0 list-none flex flex-col gap-1.5">
          {more.map(({ href, label, Icon }) => (
            <li key={href}>
              <Link
                href={href}
                onClick={() => setMoreOpen(false)}
                aria-current={isActivePath(pathname, href) ? "page" : undefined}
                className="ch-more-row"
              >
                <Icon className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                {label}
              </Link>
            </li>
          ))}
          <li className="ch-more-row justify-between">
            <span>Theme</span>
            <ThemeToggle className="border border-line" />
          </li>
        </ul>
      </Sheet>
    </>
  );
}
