import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import PageTransition from "../components/PageTransition";
import PageHero, { HeroRailIntro } from "../components/hero/PageHero";
import BotRunCard from "../components/hero/BotRunCard";
import { RailLayout, RailSection } from "../components/hero/Rail";
import SectionPill from "../components/nav/SectionPill";
import Courses from "../components/home/Courses";
import AILabSections from "../components/home/AILabSections";
import Instructor from "../components/home/Instructor";
import Testimonial from "../components/home/Testimonial";
import ContentPreview from "../components/home/ContentPreview";
import { PhoneContent, PhoneLab, PhoneMeet } from "../components/home/PhoneSections";
import SiteFooter from "../components/SiteFooter";
import JsonLd from "../components/JsonLd";
import { buildMetadata } from "../lib/site";
import { buildHomeJsonLd } from "../lib/seo";
import { getHomePage, getSiteSettings } from "../lib/content";
import { contactCta } from "../lib/navigation";
import { getPublishedTestimonials } from "../supabase/testimonialRepository";

// Interim revalidation strategy until the Sanity webhook is wired up
// (needs a deployed URL first — see Phase 2 doc). Courses and
// ContentPreview fetch Sanity data inside this page's tree.
export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const home = await getHomePage();
  return buildMetadata({ title: home.seoTitle, description: home.seoDescription, path: "/" });
}

/** A section with a compact phone/tablet layout: one or the other shows (hero.css). */
function PhoneAndDesktop({ phone, desktop }: { phone: ReactNode; desktop: ReactNode }) {
  return (
    <>
      {phone}
      <div className="ch-desktop">{desktop}</div>
    </>
  );
}

/**
 * Home: the circuit hero (design/promptatwork-hero-redesign), then the
 * existing sections in their existing order. On phones and tablets the
 * sections hang from the rail, numbered 01…NN, with the section pill and
 * "Jump to a section" sheet; on desktop they render as before. Section
 * names are the Home page's Circuit hero → "Section names".
 */
export default async function Home() {
  const [settings, home, testimonials] = await Promise.all([getSiteSettings(), getHomePage(), getPublishedTestimonials(3)]);
  const c = home.circuit;
  const person = { name: settings.personName, designation: home.heroPersonRole };
  const names = c?.railSections ?? [];

  const cardProps = {
    customer: home.heroCardCustomer,
    reply: home.heroCardReply,
    steps: home.heroCardSteps ?? [],
    footer: home.heroCardFooter,
  };

  // The rail's sections, in page order. Each is numbered by position, so a
  // section with nothing to show (no testimonials yet, no Connect copy)
  // leaves no gap in the numbers. names[0] is "Top". "about" is the
  // anchor /about redirects to (next.config.ts), on every screen size.
  const sections: { key: string; id?: string; name?: { label?: string; short?: string }; desktop: boolean; node: ReactNode; end?: boolean }[] = [
    ...(c
      ? [
          {
            key: "build",
            name: names[1],
            desktop: false,
            node: (
              <>
                {c.mobileStepTitle && <h2 className="ch-rsec-title">{c.mobileStepTitle}</h2>}
                <BotRunCard title={c.cardTitle} badge={c.cardBadge} compact {...cardProps} />
              </>
            ),
          },
        ]
      : []),
    { key: "courses", name: names[2], desktop: true, node: <Courses /> },
    { key: "lab", name: names[3], desktop: true, node: <PhoneAndDesktop phone={<PhoneLab />} desktop={<AILabSections />} /> },
    { key: "meet", id: "about", name: names[4], desktop: true, node: <PhoneAndDesktop phone={<PhoneMeet />} desktop={<Instructor />} /> },
    ...(testimonials.length ? [{ key: "testimonials", name: names[5], desktop: true, node: <Testimonial /> }] : []),
    { key: "content", name: names[6], desktop: true, node: <PhoneAndDesktop phone={<PhoneContent />} desktop={<ContentPreview />} /> },
    ...(c?.connectTitle
      ? [
          {
            key: "connect",
            name: names[7],
            desktop: false,
            end: true,
            node: (
              <div className="ch-card ch-card--compact mt-1">
                <h2 className="ch-rsec-title m-0!">{c.connectTitle}</h2>
                {c.connectText && <p className="m-0 text-[15px] leading-[23px] text-muted">{c.connectText}</p>}
                <Link href={contactCta.href} className="paw-btn paw-btn--primary justify-center">
                  {contactCta.label}
                  <ArrowRight className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                </Link>
              </div>
            ),
          },
        ]
      : []),
  ];

  return (
    <PageTransition className="min-h-screen">
      <JsonLd data={buildHomeJsonLd(settings)} />
      <main>
        {c?.headline && (
          <PageHero
            id="home"
            circuit={c}
            person={person}
            card={
              <BotRunCard
                title={c.cardTitle}
                kicker={c.cardKicker}
                badge={c.cardBadge}
                progress={c.cardProgress}
                chip={{ title: home.heroChipTitle, meta: home.heroChipMeta }}
                {...cardProps}
              />
            }
          />
        )}
        <RailLayout>
          {c && <HeroRailIntro circuit={c} />}
          {sections.map((s, i) => (
            <RailSection
              key={s.key}
              id={s.id ?? `rail-${s.key}`}
              n={i + 1}
              label={s.name?.label ?? ""}
              short={s.name?.short}
              end={s.end}
              mobileOnly={!s.desktop}
            >
              {s.node}
            </RailSection>
          ))}
        </RailLayout>
        <SectionPill topShort={names[0]?.short ?? "TOP"} topLabel={names[0]?.label ?? "Top"} total={sections.length} />
      </main>
      <SiteFooter />
    </PageTransition>
  );
}
