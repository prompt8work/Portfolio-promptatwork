import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import type { CircuitHero } from "../../lib/content-types";
import { getInstitutes, getSiteSettings } from "../../lib/content";
import { brand } from "../../lib/navigation";
import SearchButton from "../nav/SearchButton";
import HeroCircuit from "./HeroCircuit";
import HeroInlineNav from "./HeroInlineNav";
import HeroStrip from "./HeroStrip";

const HEADSHOT = "/images/niharika-headshot.jpg";

export type HeroPerson = { name: string; designation?: string };

/**
 * The headline with its accent phrase in gradient text. The desktop copy is
 * the page's one <h1>; the phone copy (only one of the two is ever shown)
 * is a heading for assistive tech without being a second <h1> in the HTML.
 */
function Headline({ circuit, className, phone = false }: { circuit: CircuitHero; className: string; phone?: boolean }) {
  const { headline, headlineAccent: accent } = circuit;
  const at = accent ? headline.indexOf(accent) : -1;
  const Tag = phone ? "p" : "h1";
  return (
    <Tag className={className} {...(phone ? { role: "heading", "aria-level": 1 } : {})}>
      {at === -1 ? (
        headline
      ) : (
        <>
          {headline.slice(0, at)}
          <span className="ch-accent">{accent}</span>
          {headline.slice(at + accent!.length)}
        </>
      )}
    </Tag>
  );
}

function Ctas({ circuit, className }: { circuit: CircuitHero; className: string }) {
  if (!circuit.ctas?.length) return null;
  return (
    <div className={className}>
      {circuit.ctas.map((c, i) => (
        <Link key={c.href} href={c.href} className={`paw-btn ${i === 0 ? "paw-btn--primary" : "paw-btn--secondary bg-card"}`}>
          {c.label}
          {i === 0 && <ArrowRight className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />}
        </Link>
      ))}
    </div>
  );
}

async function Proof({ circuit, phone = false }: { circuit: CircuitHero; phone?: boolean }) {
  // Collaborator names (anything matching an institute document) stay saved
  // in Sanity but show only when Site settings allows them; if that leaves
  // nothing, the segments (or the count) stand in. Other names (tools) stay.
  const all = circuit.proofNames?.filter(Boolean) ?? [];
  const [settings, institutes] = await Promise.all([getSiteSettings(), getInstitutes()]);
  const isCollaborator = (n: string) => institutes.some((i) => i.name.toLowerCase() === n.toLowerCase());
  const count = settings.collaborations;
  let names = settings.showCollaboratorLogos ? all : all.filter((n) => !isCollaborator(n));
  if (all.length && !names.length) {
    // "Cohorts and team training for: Corporates · Colleges · Schools"
    names = count?.segments?.length ? count.segments : count?.value ? [`${count.value} collaborations`] : [];
  }
  const link = circuit.proofLink?.href && circuit.proofLink.label ? circuit.proofLink : null;
  if (!circuit.proofLabel || (!names.length && !link)) return null;
  const label = <span className="font-mono text-[11px] tracking-[0.05em] uppercase text-muted">{circuit.proofLabel}</span>;
  const linkEl = link && (
    <a href={link.href} target="_blank" rel="noopener noreferrer" className="text-primary font-medium hover:underline">
      {link.label} →
    </a>
  );
  if (phone) {
    return (
      <p className="mt-4 mb-0 text-[13px] leading-5 text-muted flex flex-col gap-1">
        {label}
        <span>{linkEl ?? names.join(" · ")}</span>
      </p>
    );
  }
  return (
    <p className="m-0 flex flex-wrap items-baseline gap-x-7 gap-y-2.5">
      <span className="-mr-[18px]">{label}</span>
      {linkEl ? <span className="text-base">{linkEl}</span> : names.map((n) => <span key={n} className="text-base font-medium">{n}</span>)}
    </p>
  );
}

function Stats({ circuit, phone = false }: { circuit: CircuitHero; phone?: boolean }) {
  const stats = circuit.stats?.filter((s) => s.value) ?? [];
  if (!stats.length) return null;
  if (phone) {
    return (
      <div className="ch-glass mt-5 flex items-center gap-3.5 px-3.5 py-3 rounded-[14px]" style={{ boxShadow: "none" }}>
        <Image src={HEADSHOT} alt="" aria-hidden="true" width={36} height={36} className="w-9 h-9 rounded-full object-cover" />
        {stats.map((s, i) => (
          <div key={s._key ?? i} className="flex items-center gap-3.5">
            {i > 0 && <span className="w-px h-7 bg-line" aria-hidden="true" />}
            <div>
              <div className="text-[17px] leading-[22px] font-semibold">{s.shortValue || s.value}</div>
              <div className="font-mono text-[9.5px] tracking-[0.05em] uppercase text-muted">{s.shortLabel || s.label}</div>
            </div>
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-5">
      <Image src={HEADSHOT} alt="" aria-hidden="true" width={48} height={48} className="w-12 h-12 rounded-full object-cover border-2 border-line" />
      {stats.map((s, i) => (
        <div key={s._key ?? i} className="flex items-center gap-5">
          {i > 0 && <span className="w-px h-9 bg-line" aria-hidden="true" />}
          <div>
            <div className="text-xl leading-[26px] font-semibold">{s.value}</div>
            <div className="text-[13px] text-muted">{s.label}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * The below-the-hero block on phones and tablets: buttons, stats (home) and
 * proof line. It sits inside the rail column (RailLayout), so pages place it
 * themselves, first thing in the rail.
 */
export function HeroRailIntro({ circuit }: { circuit: CircuitHero }) {
  return (
    <div className="ch-mobile">
      <Ctas circuit={circuit} className="ch-m-ctas" />
      <Stats circuit={circuit} phone />
      <Proof circuit={circuit} phone />
    </div>
  );
}

/**
 * The circuit hero for Home, Courses, AI Lab and Blog (context file §5–§10).
 * Desktop (≥1241px): the 860px circuit hero with links inside it and the
 * page's card on the line. Phone/tablet (≤1240px): logo row and search,
 * name, headline and the strip that turns into the rail. Both render on the
 * server; CSS shows one, so there is no layout shift and no flash.
 * data-hero lets the scroll pill know when the hero has left the screen.
 */
export default function PageHero({
  id,
  circuit,
  person,
  card,
}: {
  id: string;
  circuit: CircuitHero;
  person: HeroPerson;
  card?: ReactNode;
}) {
  const word: [string, string] = [circuit.wordLead ?? "", circuit.wordAccent ?? ""];
  const labels = circuit.stageLabels?.length === 5 ? circuit.stageLabels : ["", "", "", "", ""];

  return (
    <header data-hero id="top">
      <div className="ch-desktop ch-hero">
        <HeroCircuit id={`${id}-d`} labels={labels} word={word} />
        <div className="ch-hero-wrap">
          <HeroInlineNav />
          <div className="ch-top">
            <p className="m-0 flex flex-wrap items-baseline gap-x-3.5 gap-y-1">
              <span className="text-[30px] leading-9 font-semibold tracking-[-0.025em]">{person.name}</span>
              {person.designation && (
                <span className="font-mono text-[11px] tracking-[0.05em] uppercase text-muted">{person.designation}</span>
              )}
            </p>
            <Headline circuit={circuit} className="ch-h1" />
            {circuit.sub && <p className="m-0 text-[17px] leading-[26px] text-muted max-w-[620px]">{circuit.sub}</p>}
          </div>
          <div className="ch-below">
            <Ctas circuit={circuit} className="flex flex-wrap gap-3" />
            <Stats circuit={circuit} />
            <Proof circuit={circuit} />
          </div>
          {card && (
            // The fade is on an inner wrapper: reduced motion resets the
            // fading element's transform, which must not undo the centring.
            <div className="ch-card-pos">
              <div className="ch-cardin">{card}</div>
            </div>
          )}
        </div>
      </div>

      <div className="ch-mobile ch-m-hero">
        <div className="ch-m-wrap">
          <div className="ch-m-pad">
            <div className="flex items-center justify-between h-12">
              <Link href="/" className="flex items-center gap-2.5 text-lg font-semibold" aria-label={`${brand.name} home`}>
                <Image src={brand.logo} alt="" aria-hidden="true" width={32} height={32} className="w-8 h-8 rounded-[9px]" />
                <span>
                  Prompt<span className="text-brand-accent">AtWork</span>
                </span>
              </Link>
              <SearchButton />
            </div>
            <div className="mt-[22px] flex items-center gap-2.5">
              <Image src={HEADSHOT} alt="" aria-hidden="true" width={32} height={32} className="w-8 h-8 rounded-full object-cover border-[1.5px] border-line" />
              <div className="min-w-0">
                <div className="text-base leading-5 font-semibold">{person.name}</div>
                {person.designation && <div className="font-mono text-[9.5px] tracking-[0.05em] uppercase text-muted">{person.designation}</div>}
              </div>
            </div>
            <Headline circuit={circuit} className="ch-m-h1" phone />
            {(circuit.mobileSub || circuit.sub) && <p className="ch-m-sub">{circuit.mobileSub || circuit.sub}</p>}
          </div>
          <HeroStrip id={`${id}-m`} word={word} />
        </div>
      </div>
    </header>
  );
}
