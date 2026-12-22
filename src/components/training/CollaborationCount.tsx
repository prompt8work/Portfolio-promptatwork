import type { SiteSettings } from "../../lib/content-types";

// Site settings → Collaborations count: one number with its label and the
// segments it covers. Stands in for collaborator names and logos until the
// collaborators page exists.

export default function CollaborationCount({ count }: { count?: SiteSettings["collaborations"] }) {
  if (!count?.value) return null;
  return (
    <div className="mx-auto flex w-full max-w-[760px] flex-col items-center gap-4 rounded-2xl border border-line bg-card p-6 text-center sm:flex-row sm:gap-6 sm:text-left">
      <span className="text-[clamp(40px,6vw,56px)] leading-none font-extrabold tracking-tight text-ink">{count.value}</span>
      <div className="flex flex-col gap-3">
        {count.label && <p className="m-0 text-[16px] text-ink">{count.label}</p>}
        {!!count.segments?.length && (
          <ul className="m-0 flex list-none flex-wrap justify-center gap-2 p-0 sm:justify-start">
            {count.segments.map((s) => (
              <li key={s} className="rounded-full border border-outline-variant px-3 py-1 text-[13px] text-muted">
                {s}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
