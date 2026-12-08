// Geometry of the circuit hero (design/promptatwork-hero-redesign, context
// file §6). Pure functions and constants only, so the check script
// (scripts/check-hero-paths.ts) can import them without React.
//
// The design is drawn on a 1440 × 860 frame. The SVG is rendered 1:1 with
// CSS pixels at every window width (it is never scaled), on a canvas
// CANVAS_W wide so the line reaches the edge of wide screens.

/** Width of the SVG canvas in px; wider than any screen the hero shows on. */
export const CANVAS_W = 3840;

/** y of the horizon line every block is positioned against. */
export const LINE_Y = 440;
/** x of the bus junction, where the five traces meet the line. */
export const BUS_X = 112;

/** The five stage traces, top to bottom: [y, x of the trace's vertical run]. */
export const STAGES: readonly (readonly [number, number])[] = [
  [70, 94],
  [190, 78],
  [310, 62],
  [580, 78],
  [720, 94],
];

/** Decorative stubs in the left margin: [y, x end]. */
export const STUBS: readonly (readonly [number, number])[] = [
  [130, 86],
  [250, 70],
  [650, 86],
  [800, 102],
];

/** Beads running along the line: [delay s, duration s]. */
export const BEADS: readonly (readonly [number, number])[] = [
  [5.0, 7],
  [6.6, 8.5],
  [8.1, 6.5],
  [9.4, 9],
];

/**
 * A right-angle trace with 14px rounded corners, from off-canvas left at
 * height y, down (or up) at x = busX, then along the line to the junction.
 */
export function tracePath(y: number, busX: number): string {
  const r = 14;
  if (y < LINE_Y) {
    return `M-10 ${y} H ${busX - r} Q ${busX} ${y} ${busX} ${y + r} V ${LINE_Y - r} Q ${busX} ${LINE_Y} ${busX + r} ${LINE_Y} H ${BUS_X}`;
  }
  return `M-10 ${y} H ${busX - r} Q ${busX} ${y} ${busX} ${y - r} V ${LINE_Y + r} Q ${busX} ${LINE_Y} ${busX + r} ${LINE_Y} H ${BUS_X}`;
}

/** The dot grid in the left margin: x 8…104 step 16, y 24…856 step 16. */
export function dotGrid(): [number, number][] {
  const dots: [number, number][] = [];
  for (let x = 8; x <= 104; x += 16) for (let y = 24; y <= 856; y += 16) dots.push([x, y]);
  return dots;
}
