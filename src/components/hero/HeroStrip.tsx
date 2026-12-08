import type { CSSProperties } from "react";

/**
 * The phone strip (context file §10.4): a node pops in, draws the line and
 * writes the word, and its stub turns down the page into the rail. Timings
 * are in hero.css (.ch-strip). Decorative; the h1 above carries the words.
 */
export default function HeroStrip({ id, word }: { id: string; word: [string, string] }) {
  const ref = (name: string) => `${id}-${name}`;
  const url = (name: string) => `url(#${ref(name)})`;
  const stop = (color: string, opacity?: string): CSSProperties => ({ stopColor: `var(${color})`, ...(opacity ? { stopOpacity: opacity } : {}) });

  return (
    <svg
      viewBox="0 0 390 112"
      preserveAspectRatio="xMinYMin meet"
      aria-hidden="true"
      className="ch-strip block w-full h-[112px] overflow-visible"
    >
      <defs>
        <linearGradient id={ref("ink")} x1="38" y1="0" x2="330" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" style={stop("--ch-ink-from")} />
          <stop offset="1" style={stop("--ch-ink-to")} />
        </linearGradient>
        <linearGradient id={ref("wire")} x1="20" y1="0" x2="390" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" style={stop("--ch-wire0")} />
          <stop offset="1" style={stop("--ch-wire1", "0.35")} />
        </linearGradient>
        <mask id={ref("sweep")}>
          <rect className="ch-sweep" x="30" y="24" width="380" height="80" fill="#fff" />
        </mask>
      </defs>
      <path className="ch-thread" d="M-10 -14 H 2 Q 8 -14 8 -8 V 12 Q 8 18 12 18" pathLength={100} stroke="var(--ch-thread-to)" strokeOpacity="0.45" />
      <path
        className="ch-thread"
        d="M-10 50 H 2 Q 8 50 8 44 V 24 Q 8 18 12 18"
        pathLength={100}
        stroke="var(--ch-thread-to)"
        strokeOpacity="0.45"
        style={{ animationDelay: "0.1s" }}
      />
      <path className="ch-wire" d="M20 18 H 900" pathLength={100} stroke={url("wire")} />
      <path className="ch-wire ch-stub" d="M20 18 V 112" pathLength={100} />
      <path className="ch-bead" d="M20 18 H 390" pathLength={100} style={{ animationDelay: "3.2s, 3.2s", animationDuration: "5s, .01s" }} />
      <path className="ch-bead" d="M20 18 H 390" pathLength={100} style={{ animationDelay: "5.1s, 5.1s", animationDuration: "6.5s, .01s" }} />
      <text className="ch-word" x="38" y="82" stroke={url("ink")} mask={url("sweep")}>
        <tspan className="ch-w1">{word[0]}</tspan>
        <tspan className="ch-w2">{word[1]}</tspan>
      </text>
      <circle className="ch-pen" cx="0" cy="18" r="3.5" />
      <g className="ch-pop">
        <rect className="ch-orch" x="10" y="8" width="20" height="20" rx="4" strokeWidth="1.5" />
        <path d="M17 14 L21 18 L17 22" fill="none" stroke="var(--accent-violet)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}
