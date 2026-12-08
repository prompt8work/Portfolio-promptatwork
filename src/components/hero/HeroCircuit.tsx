import type { CSSProperties } from "react";
import { BEADS, BUS_X, CANVAS_W, LINE_Y, STAGES, STUBS, tracePath } from "./circuitPaths";

/**
 * The desktop circuit (context file §6): five stage traces flow into one
 * line, which writes the page's word. Pure SVG and CSS keyframes
 * (src/app/hero.css); no JavaScript runs. `id` keeps gradient and mask ids
 * unique when two circuits share a page.
 */
export default function HeroCircuit({ id, labels, word }: { id: string; labels: string[]; word: [string, string] }) {
  const ref = (name: string) => `${id}-${name}`;
  const url = (name: string) => `url(#${ref(name)})`;
  const delay = (s: number): CSSProperties => ({ animationDelay: `${s.toFixed(2)}s` });
  const stop = (color: string, opacity?: string): CSSProperties => ({ stopColor: `var(${color})`, ...(opacity ? { stopOpacity: opacity } : {}) });

  return (
    // Drawn 1:1 with CSS pixels at every window width (never scaled), so the
    // line stays at y 440 where the hero's text and card are placed. The
    // canvas is wider than any screen; the hero clips what doesn't fit.
    <svg
      viewBox={`0 0 ${CANVAS_W} 860`}
      width={CANVAS_W}
      height={860}
      role="img"
      aria-label={`Five stages, ${labels.join(", ").toLowerCase()}, flow into one line, which writes the word ${word.join("")}`}
      className="absolute left-0 top-0 block max-w-none"
    >
      <defs>
        <linearGradient id={ref("ink")} x1={BUS_X} y1="0" x2="720" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" style={stop("--ch-ink-from")} />
          <stop offset="1" style={stop("--ch-ink-to")} />
        </linearGradient>
        <linearGradient id={ref("thread")} x1="0" y1="0" x2={BUS_X} y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" style={stop("--ch-thread-from", "var(--ch-thread-from-op)")} />
          <stop offset="1" style={stop("--ch-thread-to")} />
        </linearGradient>
        <linearGradient id={ref("wire")} x1={BUS_X} y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" style={stop("--ch-wire0")} />
          <stop offset="0.55" style={stop("--ch-wire1")} />
          <stop offset="1" style={stop("--ch-wire1", "0.3")} />
        </linearGradient>
        <radialGradient id={ref("glow")}>
          <stop offset="0" style={stop("--ch-glow-blue", "var(--ch-glow-blue-op)")} />
          <stop offset="1" style={stop("--ch-glow-blue", "0")} />
        </radialGradient>
        <radialGradient id={ref("glowv")}>
          <stop offset="0" style={stop("--ch-glow-violet", "0.12")} />
          <stop offset="1" style={stop("--ch-glow-violet", "0")} />
        </radialGradient>
        <pattern id={ref("dots")} x="0" y="16" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="8" cy="8" r="1" className="ch-dots" />
        </pattern>
        <mask id={ref("sweep")}>
          <rect className="ch-sweep" x="96" y="446" width="1344" height="130" fill="#fff" />
        </mask>
      </defs>

      <g className="ch-bloom">
        <ellipse cx="60" cy={LINE_Y} rx="120" ry="260" fill={url("glow")} />
        <ellipse cx="520" cy="470" rx="200" ry="46" fill={url("glowv")} />
      </g>
      <rect x="0" y="16" width={BUS_X} height="844" fill={url("dots")} opacity="0.5" />

      {STUBS.map(([y, x], i) => (
        <g key={`stub-${y}`}>
          <path
            className="ch-thread"
            d={`M-10 ${y} H ${x - 10}`}
            pathLength={100}
            stroke={url("thread")}
            style={{ ...delay(i * 0.1), strokeOpacity: i === STUBS.length - 1 ? 0.35 : 0.4 }}
          />
          <circle className="ch-via" cx={x - 6} cy={y} r="2.5" strokeWidth="1" />
        </g>
      ))}

      {STAGES.map(([y, x], i) => (
        <path key={`t-${y}`} className="ch-thread" d={tracePath(y, x)} pathLength={100} stroke={url("thread")} style={delay(i * 0.1)} />
      ))}
      {STAGES.map(([y, x], i) => {
        const d = `${(4.8 + i * 0.5).toFixed(2)}s`;
        return <path key={`p-${y}`} className="ch-pulse" d={tracePath(y, x)} pathLength={100} style={{ animationDelay: `${d}, ${d}` }} />;
      })}
      {STAGES.map(([y, x], i) => (
        <g key={`n-${y}`}>
          <rect className="ch-node" x={x - 5} y={y - 5} width="10" height="10" rx="2.5" style={delay(0.25 + i * 0.1)} />
          <text className="ch-lbl" x="8" y={y - 9}>
            {labels[i]}
          </text>
        </g>
      ))}

      <path className="ch-wire" d={`M${BUS_X} ${LINE_Y} L 1440 ${LINE_Y}`} pathLength={100} stroke={url("wire")} />
      {/* Past 1440px the line carries on to the screen edge, fading in once the pen has finished. */}
      <path className="ch-wire-tail" d={`M1440 ${LINE_Y} L ${CANVAS_W} ${LINE_Y}`} stroke={url("wire")} />
      {BEADS.map(([d, dur]) => (
        <path
          key={d}
          className="ch-bead"
          d={`M${BUS_X} ${LINE_Y} L 1440 ${LINE_Y}`}
          pathLength={100}
          style={{ animationDelay: `${d}s, ${d}s`, animationDuration: `${dur}s, .01s` }}
        />
      ))}

      <text className="ch-word" x="106" y="538" stroke={url("ink")} mask={url("sweep")}>
        <tspan className="ch-w1">{word[0]}</tspan>
        <tspan className="ch-w2">{word[1]}</tspan>
      </text>
      <circle className="ch-pen" cx="0" cy={LINE_Y} r="4" />
      <circle className="ch-halo" cx={BUS_X} cy={LINE_Y} r="18" />
      <g className="ch-pop">
        <rect className="ch-orch" x="101" y="429" width="22" height="22" rx="5" strokeWidth="1.5" />
        <rect className="ch-orch-core" x="108" y="436" width="8" height="8" rx="2" />
        <text className="ch-olbl" x="132" y="428">
          BUS
        </text>
      </g>
    </svg>
  );
}
