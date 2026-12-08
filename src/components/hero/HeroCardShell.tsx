import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { brand } from "../../lib/navigation";

/** "PromptAtWork agent" → Prompt + AtWork (brand accent) + " agent". Other titles render as they are. */
export function BrandTitle({ text }: { text: string }) {
  const at = text.indexOf(brand.name);
  if (at === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}Prompt<span className="text-brand-accent">AtWork</span>
      {text.slice(at + brand.name.length)}
    </>
  );
}

/** Status pill with a blinking warm dot ("WHAT I BUILD", "NEW", …). */
export function LivePill({ children }: { children: ReactNode }) {
  return (
    <span className="ch-live font-mono text-[10px] tracking-[0.05em] uppercase">
      <span className="ch-live-dot ch-blink" aria-hidden="true" />
      {children}
    </span>
  );
}

export type StepStatus = "DONE" | "OPEN" | "RUNNING" | "QUEUED";

/** A row in the card's dark well: status dot, label, mono meta, mono status (context file §7). */
export function WellStep({ label, meta, status, href }: { label: string; meta?: string; status: StepStatus; href?: string }) {
  const inner = (
    <>
      <span className={`ch-step-dot ${status === "RUNNING" ? "ch-blink" : ""}`} aria-hidden="true" />
      <span className="min-w-0">
        <span className="block text-sm leading-5">{label}</span>
        {meta && <span className="block font-mono text-[10px] tracking-[0.05em] uppercase text-[var(--well-meta)]">{meta}</span>}
      </span>
      <span className="ch-step-status font-mono text-[10px] tracking-[0.05em]">{status}</span>
    </>
  );
  return (
    <li>
      {href ? (
        <Link href={href} className="ch-step" data-status={status}>
          {inner}
        </Link>
      ) : (
        <span className="ch-step" data-status={status}>
          {inner}
        </span>
      )}
    </li>
  );
}

/**
 * The hero card's shell, shared by every page (context file §7): glass, the
 * PromptAtWork logo in the header (where the brand lives on desktop), title
 * and kicker, the live pill, then the card's own body. The logo is
 * decorative: the brand is in the title text beside it.
 */
export default function HeroCardShell({
  title,
  kicker,
  badge,
  compact = false,
  children,
}: {
  title?: string;
  kicker?: string;
  badge?: string;
  compact?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={`ch-card ${compact ? "ch-card--compact" : ""}`}>
      <div className="flex items-center gap-3">
        <Image
          src={brand.logo}
          alt=""
          aria-hidden="true"
          width={compact ? 34 : 40}
          height={compact ? 34 : 40}
          className={compact ? "rounded-[10px] shrink-0" : "rounded-[11px] shrink-0"}
        />
        <div className="min-w-0 flex-1">
          {title && (
            <div className={`${compact ? "text-[15px]" : "text-[17px]"} leading-6 font-semibold`}>
              <BrandTitle text={title} />
            </div>
          )}
          {kicker && !compact && <div className="font-mono text-[11px] tracking-[0.05em] uppercase text-muted">{kicker}</div>}
        </div>
        {badge && <LivePill>{badge}</LivePill>}
      </div>
      {children}
    </div>
  );
}
