import { CodeXml, FileText, GraduationCap, ShieldCheck, Target } from "lucide-react";
import Reveal from "../motion/Reveal";
import MethodSplit from "../training/MethodSplit";
import type { SiteSettings } from "../../lib/content-types";
import { statValue, type PortfolioProfile, type Tone, type WhyIcon } from "../../lib/portfolio";
import { card, CtaButton, eyebrow, muted, tag } from "./ui";

// Sections only the training profile fills (Studio fields heroStats,
// trainingCategories, toolGroups and formats). Each renders only when its
// field has content, on the same tokens and card styles as the rest of
// the portfolio template.

export const whyIcons: Record<WhyIcon, typeof CodeXml> = {
  code: CodeXml,
  graduation: GraduationCap,
  document: FileText,
  shield: ShieldCheck,
  target: Target,
};

/** Tone → the solid accent used for dots and bars (same as the course cards). */
export const toneBar: Record<Tone, string> = {
  cyan: "bg-primary",
  green: "bg-secondary",
  violet: "bg-accent-violet",
};

export const pill = "rounded-full border border-outline-variant px-2.5 py-0.5 text-xs font-medium text-muted";

/** One row of numbers directly under the hero: 5 across on desktop, 2 on phones. */
export function StatsStrip({
  stats,
  collaborations,
}: {
  stats: NonNullable<PortfolioProfile["heroStats"]>;
  /** Site settings' collaborations count, for {collaborations} in a value. */
  collaborations?: string;
}) {
  return (
    <div id="stats" className="mx-auto max-w-[1200px] scroll-mt-20 px-4 pb-12 md:px-8">
      <ul className="grid grid-cols-2 gap-y-7 border-y border-line py-7 lg:grid-cols-5 lg:divide-x lg:divide-line">
        {stats.map((s, i) => (
          <li
            key={s._key}
            className={`flex flex-col items-center gap-1 px-4 text-center ${
              i === stats.length - 1 && stats.length % 2 === 1 ? "col-span-2 lg:col-span-1" : ""
            }`}
          >
            <span className="text-[clamp(26px,3vw,34px)] leading-none font-extrabold tracking-tight text-ink">{statValue(s, { collaborations })}</span>
            <span className={`text-[13.5px] ${muted}`}>{s.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Ways to work together, shortest to longest: a ladder on desktop, a snap scroller on phones. */
export function FormatsLadder({ formats }: { formats: NonNullable<PortfolioProfile["formats"]> }) {
  const items = formats.items ?? [];
  return (
    <>
      <div
        role="region"
        aria-label={formats.eyebrow ?? "Engagement formats"}
        tabIndex={0}
        className="-mx-4 overflow-x-auto px-4 pb-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:mx-0 lg:overflow-visible lg:px-0 lg:pb-0"
      >
        <ol className="flex snap-x snap-mandatory gap-4 lg:grid lg:grid-cols-5 lg:gap-5">
          {items.map((f, i) => (
            <li
              key={f._key}
              className={`${card} relative flex min-w-[78%] snap-start flex-col p-5 sm:min-w-[44%] lg:min-w-0`}
            >
              <span className="font-mono text-xs text-primary">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-1.5 mb-2.5 text-[17px] leading-snug font-semibold text-ink">{f.title}</h3>
              {f.duration && <span className={`${pill} mb-4 self-start`}>{f.duration}</span>}
              <dl className="grid gap-3 text-sm">
                {f.bestFor && (
                  <div>
                    <dt className={eyebrow}>Best for</dt>
                    <dd className={`mt-1 ${muted}`}>{f.bestFor}</dd>
                  </div>
                )}
                {f.youGet && (
                  <div>
                    <dt className={eyebrow}>You get</dt>
                    <dd className="mt-1 text-ink">{f.youGet}</dd>
                  </div>
                )}
              </dl>
              {i < items.length - 1 && (
                <span
                  aria-hidden
                  className="absolute top-1/2 -right-[15px] z-10 hidden -translate-y-1/2 bg-canvas px-0.5 font-bold text-primary lg:block"
                >
                  →
                </span>
              )}
            </li>
          ))}
        </ol>
      </div>
      {formats.note && <p className={`mt-6 text-center text-sm ${muted}`}>{formats.note}</p>}
    </>
  );
}

/** One row per tool group: label on the left (above on phones), chips wrapping on the right. */
export function ToolGroupList({ tools }: { tools: NonNullable<PortfolioProfile["toolGroups"]> }) {
  const groups = tools.groups ?? [];
  return (
    <div className={`${card} divide-y divide-line px-5 md:px-7`}>
      {groups.map((g, i) => (
        <Reveal key={g._key} className="grid gap-3 py-4 md:grid-cols-[220px_1fr] md:items-baseline md:gap-6">
          <h3 className="text-[15px] font-semibold text-ink">{g.label}</h3>
          <ul className="flex flex-wrap gap-2">
            {g.tools?.map((t) => (
              <li key={t} className={tag}>
                {t}
              </li>
            ))}
            {i === groups.length - 1 && tools.moreLabel && <li className={`${tag} border-dashed`}>{tools.moreLabel}</li>}
          </ul>
        </Reveal>
      ))}
    </div>
  );
}

/**
 * Trainings as per requirement: who it's for, the areas,
 * the practice / theory split and the button on the left; how it runs
 * (numbered steps) on the right.
 */
export function CustomTrainingPanel({
  custom,
  method,
}: {
  custom: NonNullable<PortfolioProfile["customTraining"]>;
  method?: SiteSettings["trainingMethod"];
}) {
  const steps = custom.steps ?? [];
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Reveal className={`${card} flex flex-col gap-6 p-6 md:p-7`}>
        {!!custom.forWho?.length && (
          <div>
            <h3 className={eyebrow}>For</h3>
            <ul className="mt-2.5 flex flex-wrap gap-2">
              {custom.forWho.map((w) => (
                <li key={w} className="rounded-full bg-secondary/15 px-3 py-1 text-sm font-semibold text-ink">
                  {w}
                </li>
              ))}
            </ul>
          </div>
        )}
        {!!custom.areas?.length && (
          <div>
            <h3 className={eyebrow}>Areas</h3>
            <ul className="mt-2.5 flex flex-wrap gap-2">
              {custom.areas.map((a, i) => (
                <li key={a} className={`${tag} ${i === custom.areas!.length - 1 && /anything|else|more/i.test(a) ? "border-dashed" : ""}`}>
                  {a}
                </li>
              ))}
            </ul>
          </div>
        )}
        {custom.showMethod !== false && <MethodSplit method={method} />}
        {custom.cta?.label && (
          <div className="mt-auto">
            <CtaButton cta={custom.cta} />
          </div>
        )}
      </Reveal>
      <Reveal>
        {!!steps.length && (
          <ol className={`${card} grid h-full content-start gap-6 p-6 md:p-7`}>
            {steps.map((st, i) => (
              <li key={st._key} className="grid grid-cols-[auto_1fr] gap-x-4">
                <span className="font-mono text-xs leading-6 text-primary">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="text-[16px] font-semibold text-ink">{st.title}</h3>
                  {st.text && <p className={`mt-1 text-[15px] ${muted}`}>{st.text}</p>}
                </div>
              </li>
            ))}
          </ol>
        )}
      </Reveal>
    </div>
  );
}
