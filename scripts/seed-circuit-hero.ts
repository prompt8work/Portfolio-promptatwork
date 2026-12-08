/**
 * Seeds the circuit hero's words (design/promptatwork-hero-redesign) into the
 * new "circuit" field of the Home page and of the Courses, AI Lab and Blog
 * Page documents.
 *
 * Additive only: it sets the "circuit" object when it is missing and never
 * touches any other field, so the live site (which doesn't read "circuit"
 * until the redesign ships) is unchanged. Run it again and nothing happens;
 * edit the words in Studio afterwards.
 *
 * Content discipline (CLAUDE.md, "nothing may be invented"): the copy is the
 * owner's approved design copy (context file §7 and §9). Claims that aren't
 * backed by Sanity data yet are left out until the owner confirms them:
 *   - home stats: "500+ learners"
 *   - proof names: "Gate6 Technologies", "Brand Concepts" (home, Courses)
 *   - AI Lab "built with": "LangGraph", "Gemini" (not in any project's tech)
 *   - Courses card pill "ENROLLING", AI Lab card footnote, the 07 Connect copy
 *
 * Run with: npx tsx scripts/seed-circuit-hero.ts [--dry-run]
 */
import { config } from "dotenv";
config({ path: ".env.local" });

import { createClient } from "next-sanity";

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET;
const token = process.env.SANITY_API_TOKEN;
if (!projectId || !dataset || !token) {
  throw new Error("Missing NEXT_PUBLIC_SANITY_PROJECT_ID / NEXT_PUBLIC_SANITY_DATASET / SANITY_API_TOKEN in .env.local");
}
const client = createClient({
  projectId,
  dataset,
  apiVersion: process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2024-01-01",
  token,
  useCdn: false,
});
const dryRun = process.argv.includes("--dry-run");

let k = 0;
const key = () => `ch${(k++).toString(36)}`;
const ctas = (...pairs: [string, string][]) => pairs.map(([label, href]) => ({ _key: key(), _type: "cta", label, href }));

async function main() {
  const linkedin: string | undefined = await client.fetch(`*[_id == "site-settings"][0].linkedin`);
  const linkedinUrl = linkedin ? (linkedin.startsWith("http") ? linkedin : `https://${linkedin}`) : undefined;

  const docs: Record<string, object> = {
    "home-page": {
      headline: "Put AI to work for your business, team & career",
      headlineAccent: "business, team & career",
      sub: "I help teams turn AI tools into everyday results: I find where AI fits in a team's workflow, build the solution, and train the people who will use it.",
      mobileSub: "I find where AI fits in your team's workflow, build the solution, and train the people who will use it.",
      ctas: ctas(["Explore AI Solutions", "/ai-lab"], ["Start Learning", "/training"]),
      stats: [
        { _key: key(), _type: "stat", value: "10+ years", label: "Software engineering & training", shortValue: "10+ yrs", shortLabel: "Engineering & training" },
      ],
      wordLead: "prompt",
      wordAccent: "atwork",
      stageLabels: ["PROMPT", "RETRIEVE", "PLAN", "ACT", "EVALUATE"],
      proofLabel: "TRUSTED BY TEAMS AT",
      proofNames: ["Boston Institute of Analytics"],
      cardTitle: "PromptAtWork agent",
      cardKicker: "WHATSAPP AUTOMATION · ANY BUSINESS SIZE",
      cardBadge: "WHAT I BUILD",
      cardProgress: 75,
      mobileStepEyebrow: "What I build",
      mobileStepTitle: "An agent that answers, acts and hands off",
      railSections: [
        ["Top", "TOP"],
        ["What I build", "BUILD"],
        ["Courses", "COURSES"],
        ["AI Lab", "AI LAB"],
        ["Meet Niharika", "ABOUT"],
        ["Testimonials", "VOICES"],
        ["Content", "CONTENT"],
        ["Connect", "CONNECT"],
      ].map(([label, short]) => ({ _key: key(), _type: "railSection", label, short })),
    },
    "page-training": {
      headline: "Hands-on AI courses for tech and non-tech teams",
      headlineAccent: "AI courses",
      sub: "Free short courses on new frameworks and agentic techniques, plus paid and structured programs, each with a handbook and a notebook.",
      ctas: ctas(["Browse Free Courses", "#free"], ["Enquire for Your Team", "/contact"]),
      wordLead: "courses",
      wordAccent: ".",
      stageLabels: ["LEARN", "PRACTICE", "BUILD", "EVALUATE", "SHIP"],
      proofLabel: "COHORTS AND TEAM TRAINING FOR",
      proofNames: ["Boston Institute of Analytics"],
      featuredWorkshop: { _type: "reference", _ref: "workshop-build-your-own-mcp-server" },
      mobileStepEyebrow: "Featured workshop",
      mobileStepTitle: "Start with a hands-on workshop",
    },
    "page-ai-lab": {
      headline: "All my work lives in one place",
      headlineAccent: "one place",
      sub: "Shipped systems, the architecture behind them, experiments, the prompt library and automation pipelines.",
      ctas: ctas(["View Case Studies", "/ai-lab/work"], ["Automations & Pipelines", "/ai-lab/automations"]),
      wordLead: "ai",
      wordAccent: "lab",
      stageLabels: ["RESEARCH", "PROTOTYPE", "BENCHMARK", "ARCHITECT", "DEPLOY"],
      proofLabel: "BUILT WITH",
      proofNames: ["LangChain", "Claude Code", "MCP"],
      cardTitle: "AI Lab",
      cardKicker: "FIVE SEGMENTS · ONE PLACE",
      cardBadge: "UPDATED",
      mobileStepEyebrow: "What's inside",
      mobileStepTitle: "Five segments, one place",
    },
    "page-blog": {
      headline: "Latest writing & videos on AI tools and models",
      headlineAccent: "writing & videos",
      sub: "Feature-first reviews of new AI tools and models, and plain explainers of the concepts behind them.",
      ctas: ctas(["Read Latest", "#latest"], ["Watch on TV", "/videos"]),
      wordLead: "blog",
      wordAccent: ".",
      stageLabels: ["TOOLS", "MODELS", "CONCEPTS", "NOTES", "REVIEWS"],
      proofLabel: "NEW ARTICLES GO TO LINKEDIN FIRST",
      ...(linkedinUrl ? { proofLink: { label: "Follow on LinkedIn", href: linkedinUrl } } : {}),
      cardTitle: "Latest review",
      cardKicker: "BLOG · AI MODEL REVIEWS",
      cardBadge: "NEW",
      mobileStepEyebrow: "Latest",
      mobileStepTitle: "Fresh from the blog",
    },
  };

  for (const [id, circuit] of Object.entries(docs)) {
    const has: boolean = await client.fetch(`defined(*[_id == $id][0].circuit)`, { id });
    if (has) {
      console.log(`skip ${id}: circuit already set`);
      continue;
    }
    if (dryRun) {
      console.log(`would set ${id}.circuit`);
      continue;
    }
    await client.patch(id).setIfMissing({ circuit: { _type: "circuitHero", ...circuit } }).commit();
    console.log(`set  ${id}.circuit`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
