/**
 * Checks the circuit hero's path generator against the design reference.
 *
 *   npx tsx scripts/check-hero-paths.ts
 *
 * The expected paths are copied from
 * design/promptatwork-hero-redesign/reference/home-full-page-light.html.
 * When that file is present locally, the script also reads the paths from it
 * directly, so a changed reference is caught too. Exits 1 on any mismatch.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { STAGES, tracePath } from "../src/components/hero/circuitPaths";

const EXPECTED = [
  "M-10 70 H 80 Q 94 70 94 84 V 426 Q 94 440 108 440 H 112",
  "M-10 190 H 64 Q 78 190 78 204 V 426 Q 78 440 92 440 H 112",
  "M-10 310 H 48 Q 62 310 62 324 V 426 Q 62 440 76 440 H 112",
  "M-10 580 H 64 Q 78 580 78 566 V 454 Q 78 440 92 440 H 112",
  "M-10 720 H 80 Q 94 720 94 706 V 454 Q 94 440 108 440 H 112",
];

let failures = 0;
const generated = STAGES.map(([y, x]) => tracePath(y, x));

generated.forEach((d, i) => {
  const ok = d === EXPECTED[i];
  if (!ok) failures++;
  console.log(`${ok ? "ok  " : "FAIL"} stage ${i + 1}: ${d}${ok ? "" : `\n     expected: ${EXPECTED[i]}`}`);
});

const reference = join(process.cwd(), "design/promptatwork-hero-redesign/reference/home-full-page-light.html");
if (existsSync(reference)) {
  const html = readFileSync(reference, "utf8");
  const fromFile = [...html.matchAll(/<path class="thread" d="(M-10 \d+ H \d+ Q[^"]+)"/g)].map((m) => m[1]).slice(0, 5);
  const same = fromFile.length === 5 && fromFile.every((d, i) => d === generated[i]);
  if (!same) failures++;
  console.log(`${same ? "ok  " : "FAIL"} matches the reference file`);
} else {
  console.log("skip reference file not found (design folder not present)");
}

if (failures) {
  console.error(`\n${failures} check(s) failed.`);
  process.exit(1);
}
console.log("\nAll hero paths match the design.");
