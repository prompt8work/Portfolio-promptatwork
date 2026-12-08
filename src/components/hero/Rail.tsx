import type { ReactNode } from "react";

/**
 * The phone/tablet rail (context file §10): the strip's line turns down the
 * page and every section hangs from it. At ≥1241px it is a plain wrapper,
 * so the desktop sections render exactly as before.
 */
export function RailLayout({ children }: { children: ReactNode }) {
  return (
    <div className="ch-rail">
      <div className="ch-m-wrap ch-rail-inner">
        <span className="ch-rail-line" aria-hidden="true" />
        <span className="ch-rail-track" aria-hidden="true">
          <span className="ch-rail-bead" />
        </span>
        {children}
      </div>
    </div>
  );
}

/**
 * One section on the rail: a square node and "NN · LABEL" on the line
 * (phones and tablets only). data-rail-section feeds the section pill.
 */
export function RailSection({
  id,
  n,
  label,
  short,
  end = false,
  mobileOnly = false,
  children,
}: {
  id: string;
  n: number;
  label: string;
  short?: string;
  end?: boolean;
  mobileOnly?: boolean;
  children: ReactNode;
}) {
  const nn = String(n).padStart(2, "0");
  return (
    <div
      id={id}
      className={`ch-rsec ${mobileOnly ? "ch-mobile" : ""}`}
      data-rail-section={nn}
      data-rail-label={label}
      data-rail-short={short ?? label.toUpperCase()}
    >
      <p className={`ch-rsec-eyebrow ${end ? "ch-rsec-end" : ""}`}>
        {nn} · {label}
      </p>
      {children}
    </div>
  );
}
