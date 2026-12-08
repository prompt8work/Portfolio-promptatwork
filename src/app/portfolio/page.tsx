import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Code, GraduationCap } from "lucide-react";
import PageTransition from "../../components/PageTransition";
import SiteFooter from "../../components/SiteFooter";
import SubpageHero from "../../components/hero/SubpageHero";
import { PortfolioProfilesCard } from "../../components/hero/PageCards";
import { StaggerGrid, StaggerItem } from "../../components/motion/StaggerGrid";
import { TagList } from "../../components/paw/Tag";
import { getPortfolioProfiles, getPortfolioSettings, portfolioPath } from "../../lib/portfolio";
import { buildMetadata, buildBreadcrumbJsonLd } from "../../lib/site";
import { getHeroPerson, getPage } from "../../lib/content";
import JsonLd from "../../components/JsonLd";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("portfolio");
  return buildMetadata({ title: page.seoTitle ?? "", description: page.seoDescription ?? "", path: "/portfolio" });
}

const icons = [Code, GraduationCap];

// Portfolio overview: the circuit hero (words from the page's "circuit"
// field in Sanity, card listing the two profiles), then the two Sanity
// portfolio profiles side by side, the first one highlighted. The featured
// case study, projects, process, stack and institutes live on each profile
// page, so they aren't repeated here.
export default async function PortfolioPage() {
  const [profiles, settings, page, person] = await Promise.all([
    getPortfolioProfiles(),
    getPortfolioSettings(),
    getPage("portfolio"),
    getHeroPerson(),
  ]);
  const c = page.circuit;

  return (
    <PageTransition className="relative min-h-screen overflow-x-hidden">
      <JsonLd data={buildBreadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Portfolio", path: "/portfolio" }])} />
      <main>
        <SubpageHero
          id="portfolio"
          circuit={c}
          person={person}
          fallbackTitle={settings?.landingTitle ?? "Portfolio"}
          card={c && <PortfolioProfilesCard circuit={c} profiles={profiles} />}
        />
        <section id="profiles" className="w-full scroll-mt-24">
          <div className="max-w-[1280px] mx-auto px-5 sm:px-10 pt-16 sm:pt-20 pb-24 sm:pb-28">
          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {profiles.map((p, i) => {
              const Icon = icons[i % icons.length];
              return (
                <StaggerItem key={p.slug} className="h-full">
                  <Link
                    href={portfolioPath(p.slug)}
                    className={`paw-card group h-full p-3 pb-6 gap-5 ${i === 0 ? "border-[color-mix(in_srgb,var(--accent-violet)_60%,transparent)] shadow-[var(--glow-sm)]" : ""}`}
                  >
                    <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-surface-container">
                      <Image
                        src={p.heroImage.url}
                        alt={p.heroImage.alt ?? p.title}
                        fill
                        sizes="(min-width: 1280px) 600px, (min-width: 768px) 50vw, 100vw"
                        className="object-cover object-[50%_20%] transition duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
                      />
                    </div>
                    <div className="px-3 flex flex-col gap-3 flex-1">
                      <div className="flex items-center gap-2.5">
                        <span className="w-9 h-9 rounded-[10px] grid place-items-center bg-canvas border border-line text-primary">
                          <Icon className="paw-icon" aria-hidden="true" />
                        </span>
                        <span className="label-md text-muted">PROFILE {String(i + 1).padStart(2, "0")}</span>
                      </div>
                      <h2 className="m-0 text-[22px] leading-7 font-semibold tracking-[-0.01em]">{p.title}</h2>
                      <p className="m-0 text-sm leading-[22px] text-muted flex-1">{p.summary}</p>
                      {p.profileTags && p.profileTags.length > 0 && <TagList items={p.profileTags} />}
                      <span className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                        View profile <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
          </div>
        </section>
      </main>
      <SiteFooter />
    </PageTransition>
  );
}
