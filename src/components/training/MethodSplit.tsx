import type { SiteSettings } from "../../lib/content-types";

// The practice / theory split from Site settings → Training method, drawn as
// one bar. Used on every course page and on the training profile.

type Method = NonNullable<SiteSettings["trainingMethod"]>;

export default function MethodSplit({ method, className = "" }: { method?: Method; className?: string }) {
  const handsOn = method?.handsOn;
  if (handsOn == null) return null;
  const theory = method?.theory ?? 100 - handsOn;

  return (
    <div className={`rounded-2xl border border-line bg-card p-5 ${className}`}>
      {method?.title && <h3 className="m-0 mb-3 text-[16px] font-semibold text-ink">{method.title}</h3>}
      <div
        role="img"
        aria-label={`${handsOn}% hands-on practice, ${theory}% theory`}
        className="flex h-3 overflow-hidden rounded-full bg-outline-variant"
      >
        <span className="bg-secondary" style={{ width: `${handsOn}%` }} />
      </div>
      <div aria-hidden className="mt-2.5 flex justify-between gap-4 text-sm">
        <span>
          <b className="text-lg font-bold text-ink">{handsOn}%</b> <span className="text-muted">hands-on practice</span>
        </span>
        <span className="text-right">
          <b className="text-lg font-bold text-ink">{theory}%</b> <span className="text-muted">theory</span>
        </span>
      </div>
      {method?.text && <p className="m-0 mt-3 text-[15px] text-muted">{method.text}</p>}
    </div>
  );
}
