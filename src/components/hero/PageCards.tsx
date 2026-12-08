import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Download, Play } from "lucide-react";
import type { CircuitHero, Workshop } from "../../lib/content-types";
import { aiLabSections } from "../../lib/navigation";
import { trainingPath } from "../../lib/trainings";
import { portfolioPath } from "../../lib/portfolio";
import HeroCardShell, { WellStep } from "./HeroCardShell";

// The right-hand hero cards for Courses, AI Lab, Blog and Portfolio (context file §7).
// Each card's content comes from Sanity: the featured workshop, the AI Lab
// segments, the newest post and video. Title, kicker and pill are the
// page's Circuit hero fields.

const monoMeta = "font-mono text-[10px] tracking-[0.05em] uppercase";

/** Courses: the featured workshop, its hands-on modules and its free download. */
export function CourseModulesCard({ circuit, workshop }: { circuit: CircuitHero; workshop: Workshop }) {
  const groups = workshop.modules ?? [];
  const modules = (groups[groups.length - 1]?.modules ?? []).slice(0, 4);
  const download = workshop.resources?.find((r) => r.kind === "PDF" || r.kind === "Notebook");
  const href = trainingPath(workshop.slug);

  return (
    <HeroCardShell
      title={circuit.cardTitle || workshop.title}
      kicker={circuit.cardKicker || `WORKSHOP · ${workshop.category}`}
      badge={circuit.cardBadge}
    >
      {workshop.tags.length > 0 && (
        <ul className="m-0 p-0 list-none flex flex-wrap gap-1.5" aria-label="Topics">
          {workshop.tags.slice(0, 3).map((t) => (
            <li key={t} className={`${monoMeta} h-6 px-2 inline-flex items-center rounded-md border border-line text-muted`}>
              {t}
            </li>
          ))}
        </ul>
      )}
      <div className="ch-well" data-theme="dark">
        <ul className="m-0 p-0 list-none flex flex-col gap-0.5" aria-label="Modules">
          {modules.map((m) => (
            <WellStep key={m} label={m} status="OPEN" href={href} />
          ))}
        </ul>
      </div>
      {download && (
        <Link href={`${href}#free-downloads`} className="flex items-center gap-3 px-3.5 py-3 rounded-xl border text-sm" style={{ color: "var(--warm)", borderColor: "color-mix(in srgb, var(--warm) 30%, transparent)", background: "color-mix(in srgb, var(--warm) 8%, transparent)" }}>
          <Download className="w-[18px] h-[18px] shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span className="flex-1 min-w-0 font-medium text-ink">{download.title}</span>
          <span className={monoMeta}>Free download</span>
        </Link>
      )}
    </HeroCardShell>
  );
}

/** AI Lab: the five segments, each a row into the lab. */
export function LabSegmentsCard({ circuit }: { circuit: CircuitHero }) {
  const segments = aiLabSections.filter((s) => s.href !== "/ai-lab");
  return (
    <HeroCardShell title={circuit.cardTitle} kicker={circuit.cardKicker} badge={circuit.cardBadge}>
      <div className="ch-well" data-theme="dark">
        <ul className="m-0 p-0 list-none flex flex-col gap-0.5" aria-label="AI Lab segments">
          {segments.map((s) => (
            <WellStep key={s.href} label={s.label} status="OPEN" href={s.href} />
          ))}
        </ul>
      </div>
      {circuit.cardFootnote && <p className="m-0 text-[13px] leading-5 text-muted">{circuit.cardFootnote}</p>}
    </HeroCardShell>
  );
}

export type LatestPost = { slug: string; title: string; excerpt?: string; category?: string };
export type LatestVideo = { title: string; thumbnailUrl?: string; publishedAt?: string };

/** Blog: the newest post in the well, then the newest video. */
export function LatestReviewCard({ circuit, post, video }: { circuit: CircuitHero; post?: LatestPost; video?: LatestVideo }) {
  return (
    <HeroCardShell title={circuit.cardTitle} kicker={circuit.cardKicker} badge={circuit.cardBadge}>
      {post && (
        <Link href={`/blog/${post.slug}`} className="ch-well block p-4! hover:border-[var(--status-done)]" data-theme="dark">
          {post.category && <span className={`${monoMeta} text-[var(--status-done)]`}>{post.category}</span>}
          <span className="block mt-1.5 text-[17px] leading-6 font-semibold">{post.title}</span>
          {post.excerpt && <span className="block mt-1.5 text-[13px] leading-5 text-[var(--well-meta)] line-clamp-2">{post.excerpt}</span>}
          <span className="mt-3 inline-flex items-center gap-1 text-[13px] font-semibold text-[var(--status-done)]">
            Read the review <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
        </Link>
      )}
      {video && (
        <Link href="/videos" className="flex items-center gap-3 rounded-xl p-1.5 -m-1.5 hover:bg-[color-mix(in_srgb,var(--text-primary)_5%,transparent)]">
          <span className="relative w-[88px] h-[50px] shrink-0 rounded-lg overflow-hidden bg-[var(--well-bg)] grid place-items-center">
            {video.thumbnailUrl && <Image src={video.thumbnailUrl} alt="" aria-hidden="true" fill sizes="88px" className="object-cover" />}
            <Play className="relative w-4 h-4 text-white fill-white" aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className={`${monoMeta} block text-muted`}>YouTube</span>
            <span className="block text-sm font-medium leading-5 line-clamp-2">{video.title}</span>
          </span>
        </Link>
      )}
    </HeroCardShell>
  );
}

export type PortfolioProfileRow = { slug: string; title: string; profileTags?: string[] };

/** Portfolio: the two profiles in the well, each a row into its profile page. */
export function PortfolioProfilesCard({ circuit, profiles }: { circuit: CircuitHero; profiles: PortfolioProfileRow[] }) {
  return (
    <HeroCardShell title={circuit.cardTitle} kicker={circuit.cardKicker} badge={circuit.cardBadge}>
      <div className="ch-well" data-theme="dark">
        <ul className="m-0 p-0 list-none flex flex-col gap-0.5" aria-label="Portfolio profiles">
          {profiles.map((p) => (
            <WellStep
              key={p.slug}
              label={p.title}
              meta={p.profileTags?.slice(0, 2).join(" · ")}
              status="OPEN"
              href={portfolioPath(p.slug)}
            />
          ))}
        </ul>
      </div>
      {circuit.cardFootnote && <p className="m-0 text-[13px] leading-5 text-muted">{circuit.cardFootnote}</p>}
    </HeroCardShell>
  );
}
