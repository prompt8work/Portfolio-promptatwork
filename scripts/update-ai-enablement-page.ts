/**
 * Rebuilds /portfolio/ai-enablement-officer as a training-only page by
 * writing UNPUBLISHED drafts only (nothing goes live; publish in Studio):
 *
 *   - drafts.portfolio-ai-enablement-officer  (started from the existing
 *     draft, else the published document)
 *   - drafts.workshop-*  segments + order on the 3 existing courses, and
 *     7 new courses
 *   - drafts.institute-brand-concepts
 *
 * Before writing, the current draft and published versions of every
 * document it touches are saved to scripts/backups/<timestamp>/.
 *
 * Content: AI-ENABLEMENT-PAGE-CONTEXT.md (20 Dec 2026), sections 5 and 6.
 *
 * Dry run by default; add --confirm to write.
 * Run with: npx tsx scripts/update-ai-enablement-page.ts [--confirm]
 */
import { config } from "dotenv";
config({ path: ".env.local" });

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createClient, type SanityDocument } from "next-sanity";

const confirm = process.argv.includes("--confirm");

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET;
const token = process.env.SANITY_API_TOKEN;
if (!projectId || !dataset || !token) {
  throw new Error("Missing NEXT_PUBLIC_SANITY_PROJECT_ID / NEXT_PUBLIC_SANITY_DATASET / SANITY_API_TOKEN in .env.local");
}
const client = createClient({ projectId, dataset, token, apiVersion: "2025-01-01", useCdn: false, perspective: "raw" });

// ---------- helpers ----------

type Seg = "corporates" | "colleges" | "schools";
const keyed = <T extends object>(prefix: string, items: T[]) => items.map((it, i) => ({ _key: `${prefix}${i}`, ...it }));
/** Weak reference to a course: several exist only as drafts until published. */
const courseRef = (slug: string) => ({ _type: "reference", _ref: `workshop-${slug}`, _weak: true, _strengthenOnPublish: { type: "workshop" } });
const cta = (label: string, href: string, style?: "primary" | "secondary" | "link") => ({ label, href, ...(style ? { style } : {}) });
const ctas = (prefix: string, items: ReturnType<typeof cta>[]) => keyed(prefix, items.map((c) => ({ _type: "cta", ...c })));

// ---------- 5. portfolio profile ----------

const PROFILE_ID = "portfolio-ai-enablement-officer";

// Renamed courses: the old draft is deleted (it was never published).
// 22 Dec 2026: the "Build once, sell many" course no longer names its tool stack, slug included.
const retiredDrafts = ["workshop-headless-web-apps-with-sanity"];
const SITE_ID = "site-settings";
const HOME_ID = "home-page";
// Heroes whose proof line lists clients: ticked so the names stay hidden.
const clientProofPages = ["home-page", "page-portfolio", "page-training"];
// Hero words that need more than a capital first letter (the code capitalises the rest).
const heroWordFixes: Record<string, { wordLead: string; wordAccent: string }> = {
  "home-page": { wordLead: "Prompt", wordAccent: "AtWork" },
  "page-ai-lab": { wordLead: "AI ", wordAccent: "Lab" },
};
// Home page "AI Training for Teams" path: no collaborator names, learners 1,000+.
const homeTrainingProof = "1,000+ learners trained, at institutes, companies and schools.";

// Shared by every course page and this profile (Site settings → Training method).
// 22 Dec 2026: collaborator names and logos are hidden everywhere (documents
// kept for a future collaborators page); the count shows instead.
const collaborations = {
  value: "5+",
  label: "collaborations across corporates, colleges and schools",
  segments: ["Corporates", "Colleges", "Schools"],
};

const trainingMethod = {
  title: "Practice-first, every session",
  handsOn: 70,
  theory: 30,
  text: "About 70% of each session is hands-on practice and 30% is theory.",
};

const profileFields = {
  // 5.15 SEO
  seoTitle: "AI Enablement Coach & Corporate AI Training in Indore — Niharika Dhande | PromptAtWork",
  summary:
    "Hands-on AI, GenAI, AI-DLC, no-code and low-code training for corporates, colleges and schools: Claude, Gemini, ChatGPT, n8n and more. Indore, India.",

  // 5.1 hero + name card (heroImage and heroLogos kept)
  heroEyebrow: "AI Training • AI Enablement • AI-DLC • Corporates · Colleges · Schools",
  heroHeadline: "I teach people to work with *AI* — in *offices, colleges and classrooms.*",
  heroLead:
    "Hands-on AI training in code, low-code and no-code: talks, workshops, cohorts and long-term AI enablement. Every session is built on AI systems I have shipped.",
  heroChecks: ["Corporates · Colleges · Schools", "Code + low-code + no-code", "Hands-on, on your own work", "On-site & online"],
  heroCtas: ctas("hc", [
    cta("Book a discovery call", "/contact", "primary"),
    cta("See training formats", "#formats"),
    cta("Explore courses", "#workshops"),
  ]),
  heroStripLabel: "Trained learners and teams at",
  profileRole:
    "AI Enablement Coach · AI Solutions Engineer. I teach what I build — agents, RAG systems, automations and AI-driven development pipelines.",
  profileTags: ["AI & GenAI", "AI Development", "AI-DLC", "No-code & Low-code", "AI Enablement", "AI for Schools"],
  profileCtas: ctas("pc", [cta("Book a discovery call", "/contact", "primary"), cta("Read my story", "/#about")]),

  // 5.2 stats strip
  heroStats: keyed("st", [
    { value: "1,000+", label: "learners trained" },
    // Filled from Site settings → Collaborations count, so it matches the collaborations card.
    { value: "{collaborations}", label: "collaborations across corporates, colleges and schools" },
    { value: "25+", label: "AI tools taught hands-on" },
    // {years} = current year − 2010, worked out when the page renders.
    { value: "{years}+ yrs", sinceYear: 2010, label: "teaching and curriculum design, since 2010" },
    { value: "10+ yrs", label: "in engineering" },
  ]),

  // 5.3 training categories
  trainingCategories: {
    anchorId: "categories",
    eyebrow: "What I train",
    title: "Ten ways I bring *AI* into a room",
    intro: "For corporates, colleges and schools. Each runs as a talk, a workshop, a cohort or a long-term programme.",
    items: keyed("tc", [
      { title: "AI & Generative AI Trainings", description: "How LLMs work, prompt and context engineering, and using Claude, ChatGPT and Gemini well at work.", segments: ["corporates", "colleges"], type: "No-code", tone: "violet" , course: courseRef("ai-at-work-for-every-team") },
      { title: "AI Development Trainings", description: "Build with code: LLM APIs, RAG, AI agents, MCP servers and AI-assisted coding with Claude Code and Codex.", segments: ["corporates", "colleges"], type: "Code", tone: "cyan" , course: courseRef("generative-ai-engineer-program") },
      { title: "No-code AI Trainings", description: "Get real work done with AI assistants, NotebookLM, Gamma, Gems and custom GPTs — no coding at all.", segments: ["corporates", "colleges", "schools"], type: "No-code", tone: "green" , course: courseRef("ai-at-work-for-every-team") },
      { title: "Low-code AI Trainings", description: "Automate repeat work and build simple agents with n8n, Make, Zapier, Power Automate and Google AI Studio.", segments: ["corporates", "colleges"], type: "Low-code", tone: "green" , course: courseRef("no-code-ai-agents-automation") },
      { title: "AI Enablement Programmes", description: "Department-wise, monthly or bi-weekly programmes that move a whole company onto AI, with prompt libraries and usage rules.", segments: ["corporates"], type: "Code + no-code", tone: "green" , course: courseRef("ai-at-work-for-every-team") },
      { title: "AI-DLC Trainings", description: "AI-Driven Development Lifecycle: requirements, design, build, test and docs with AI agents and human sign-off, using BMAD and spec-driven methods.", segments: ["corporates", "colleges"], type: "Code", tone: "cyan" , course: courseRef("claude-code-and-ai-dlc") },
      { title: "Web Apps & Headless CMS", description: "Build web apps fast with independent frontend and backend and a headless CMS — build once, sell to many clients.", segments: ["corporates", "colleges"], type: "Code", tone: "cyan" , course: courseRef("build-once-sell-many-headless-web-apps") },
      { title: "Developer Careers with AI", description: "Resume, portfolio website, GitHub and LinkedIn built and run with GenAI, MCPs and connectors for better job reach.", segments: ["colleges", "corporates"], type: "Code + no-code", tone: "violet" , course: courseRef("developer-career-kit") },
      { title: "Institutional Collaborations", description: "Cohort lectures, industry-readiness programmes and curriculum design for training institutes and engineering colleges.", segments: ["colleges"], type: "Code + no-code", tone: "violet" , course: courseRef("industry-ready-genai-colleges") },
      { title: "AI Foundations for Schools", description: "Classes 5–12: what AI is, how it learns from data, and safe use of AI tools — from unplugged activities to no-code and basic code.", segments: ["schools"], type: "No-code + basic code", tone: "green" , course: courseRef("ai-foundations-for-schools") },
    ] satisfies { title: string; description: string; segments: Seg[]; type: string; tone: string; course: ReturnType<typeof courseRef> }[]),
  },

  // 5.4 tools
  toolGroups: {
    anchorId: "tools",
    eyebrow: "Tools",
    title: "Tools I teach, *hands-on*",
    intro: "The tools companies actually use, taught in the ones your team has approved.",
    moreLabel: "and more",
    groups: keyed("tg", [
      { label: "AI assistants", tools: ["ChatGPT", "Custom GPTs", "Claude", "Gemini", "Gems", "Microsoft 365 Copilot", "Perplexity"] },
      { label: "Claude ecosystem", tools: ["Claude Projects", "Skills", "Connectors", "Artifacts", "Claude Desktop", "Claude Code", "MCP"] },
      { label: "Google AI", tools: ["Gemini in Google Workspace", "NotebookLM", "Google AI Studio", "Stitch", "Antigravity", "Google Colab"] },
      { label: "Productivity & content", tools: ["Gamma", "Canva AI", "Napkin AI", "Fireflies", "Copilot in Word, Excel & PowerPoint"] },
      { label: "AI coding", tools: ["Claude Code", "OpenAI Codex", "GitHub Copilot", "Cursor", "v0", "Lovable", "Blackbox"] },
      { label: "AI-DLC", tools: ["BMAD Method", "Spec-driven development", "Jira agents", "Shared Claude projects", "Git"] },
      { label: "Agents & RAG", tools: ["LangChain", "LangGraph", "CrewAI", "AutoGen", "Langflow", "LangSmith", "FastMCP", "Groq", "Vector databases"] },
      { label: "No-code & low-code automation", tools: ["n8n", "Make", "Zapier", "Power Automate"] },
      { label: "Web & careers", tools: ["Headless CMS", "GitHub", "LinkedIn"] },
    ]),
  },

  // Trainings as per requirement (added 22 Dec 2026, from Niharika's brief)
  customTraining: {
    anchorId: "custom",
    eyebrow: "Custom training",
    title: "Trainings *as per your requirement*",
    intro: "Institutions and SMEs: share your TOC and training requirements, and I'll customise the training and deliver it to match.",
    forWho: ["Institutions", "SMEs"],
    areas: ["FDE (Forward Deployed Engineering)", "AI Engineering", "AI Enablement", "AI-DLC", "Anything else you need"],
    steps: keyed("cs", [
      { title: "Share your TOC and requirements", text: "Send the topics, outcomes and level you need, and who the learners are." },
      { title: "I customise the training", text: "Modules, tools and format are shaped around your TOC." },
      { title: "I deliver it, practice-first", text: "On-site in India or online, with most of every session spent hands-on." },
    ]),
    showMethod: true,
    cta: { label: "Send your requirements", href: "/contact", style: "primary" },
  },

  // 5.5 formats
  formats: {
    anchorId: "formats",
    eyebrow: "Engagement formats",
    title: "From a one-hour talk to a *year-long rollout*",
    intro: "Start small, then scale what works.",
    note: "Every format is available on-site in India or online, and starts with a free 30-minute discovery call.",
    items: keyed("fm", [
      { title: "Talk / Keynote", duration: "60–90 min", bestFor: "Colleges, schools, town halls, leadership offsites", youGet: "Where AI is going, live demos, one tool everyone can try that day" },
      { title: "Hands-on Workshop", duration: "1 day or 2 days", bestFor: "One team or one department", youGet: "Practice on real tasks, prompt library, setup guide, safe-use rules" },
      { title: "Cohort / Bootcamp", duration: "4–12 weeks, weekly or bi-weekly", bestFor: "College batches, 3- or 6-month school programmes, team upskilling", youGet: "Live classes, labs, a capstone each month, certificates" },
      { title: "AI Enablement Programme", duration: "Monthly, bi-monthly or bi-weekly, 3–12 months", bestFor: "Company-wide adoption", youGet: "Department-wise tracks, champions, shared Claude projects, usage reviews" },
      { title: "AI-DLC Coaching + Build", duration: "Embedded with your team", bestFor: "Engineering teams moving to an AI-enabled SDLC", youGet: "Agents per role, a BMAD / spec-driven pipeline, PoCs built with your team" },
    ]),
  },

  // 5.6 programmes in action (replaces the Gate6 case study pr0 and the AI Lab card)
  projects: {
    anchorId: "projects",
    eyebrow: "Training programmes",
    title: "Two corporate programmes, *end to end*",
    intro: "What was taught, to whom, and what teams kept.",
    items: keyed("tp", [
      {
        kind: "Organisation-wide AI enablement",
        title: "A corporate client: AI training for every department",
        description:
          "Department-wise AI training for nearly all staff, technical and non-technical: MIS, sales, pre-sales, post-sales, marketing, accounts and HR. Each department kept its own prompt library, plus AI bots for daily tasks.",
        tags: ["Claude", "Prompt libraries", "Department tracks", "Bots"],
        link: cta("Discuss a programme like this →", "/contact", "link"),
      },
      {
        kind: "6-day AI enablement programme · Sep 2026",
        title: "A corporate client: AI in every team's daily tools",
        description:
          "Basic and advanced prompt engineering, then AI in each team's daily tools. Teams: MIS, Design, Accounts, Sales, Pre-sales and Administration. Client name kept confidential.",
        tags: ["Prompt engineering", "Google Workspace", "Claude", "Microsoft 365"],
        link: cta("Discuss a programme like this →", "/contact", "link"),
      },
    ]),
    closingCard: {
      kind: "Free learning",
      title: "Courses, handbooks and Colab labs",
      description: "Free handbooks, notebooks and concept explainers from my courses.",
      link: cta("Browse training →", "/training", "secondary"),
    },
  },

  // 5.7 audience
  audience: {
    anchorId: "who",
    eyebrow: "Who it's for",
    title: "One coach for *every room*",
    intro: "From Class 5 classrooms to engineering teams, the same hands-on approach at the right depth.",
    panels: keyed("au", [
      { eyebrow: "Corporate tech teams", title: "Engineers, QA & tech leads", intro: "Go from using AI in a chat window to building with it.", points: ["Claude Code, Codex and Copilot in daily work", "AI-DLC: agents across the SDLC", "RAG, agents and MCP servers", "Low-code agents with n8n and Make"] },
      { eyebrow: "Corporate business teams", title: "Managers, operations & professionals", intro: "Get dependable results from AI in the work you already do.", points: ["Prompt patterns for Claude, Gemini and ChatGPT", "Department prompt libraries", "NotebookLM, Gamma and Workspace AI", "No-code automation with Zapier and Power Automate"] },
      { eyebrow: "Colleges & institutes", title: "Students, faculty & training cells", intro: "Industry-ready skills, not just theory.", points: ["1-day talks and hands-on workshops", "Industry-readiness programmes, 2–4 weeks", "3- and 6-month cohorts with monthly capstones", "Resume, portfolio, GitHub and LinkedIn with AI"] },
      { eyebrow: "Schools", title: "Classes 5–12, teachers & parents", intro: "AI foundations, taught at the right depth for each class.", points: ["AI Foundations programmes, 3 or 6 months", "Unplugged games on data and patterns", "No-code AI tools and basic code", "Safe, responsible AI use; parent sessions"] },
    ]),
  },

  // 5.8 process (keeps step keys ps0–ps4)
  process: {
    anchorId: "how",
    eyebrow: "How an engagement works",
    title: "From your workflow to a *trained team*",
    intro: "Training starts with how your people work and learn today, not with a fixed slide deck.",
    steps: keyed("ps", [
      { title: "Discover", description: "A 30-minute call with leads or faculty to find where AI actually helps." },
      { title: "Design", description: "Curriculum built around your roles, approved tools and real tasks." },
      { title: "Deliver", description: "Live, hands-on sessions where people practise on their own work." },
      { title: "Equip", description: "Prompt libraries, templates, handbooks, agents and usage guidelines handed over." },
      { title: "Iterate", description: "Review what people use, then refine the next batch." },
    ]),
    loopNote: "Feedback from step 05 shapes step 02 for the next batch.",
  },

  // 5.10 training journey (drops ro1 Gate6 and ro2 Dhande Creatives)
  experience: {
    anchorId: "experience",
    eyebrow: "Training journey",
    title: "From .NET classrooms to *AI enablement*",
    hideEarlierRoles: true,
    footLink: cta("Full engineering career →", "/portfolio/ai-solutions-engineer", "link"),
    roles: [
      {
        _key: "ro0",
        role: "AI Enablement Coach & AI Solutions Engineer",
        company: "Prompt at Work · Indore (independent)",
        period: "Oct 2026 – Present",
        major: true,
        highlights: [
          "Run AI, GenAI, AI-DLC, no-code and low-code trainings for corporates, colleges and schools.",
          "Teach agents, RAG and MCP to institute cohorts.",
          "Design programmes from 1-hour talks to 10-month courses, with handbooks, Colab labs and capstones.",
        ],
      },
      {
        _key: "ro3",
        role: "Corporate AI training",
        company: "Corporate clients",
        period: "TODO: Niharika to add dates",
        major: true,
        highlights: [
          "Ran organisation-wide, department-wise AI training for technical and non-technical staff.",
          "Ran tool-specific workshops, cohorts and team trainings for many past clients.",
        ],
      },
      {
        _key: "ro4",
        role: "Technical Faculty",
        company: "NIIT Ltd. · Bhopal",
        period: "Jul 2010 – May 2013",
        major: false,
        highlights: ["Taught .NET and software engineering, and built curriculum and hands-on exercises."],
      },
    ],
  },

  // 5.11 services (this page's own cards; heading falls back to Portfolio settings)
  services: {
    anchorId: "services",
    items: keyed("sv", [
      { title: "Corporate AI Training", description: "AI, GenAI, no-code, low-code and code trainings for tech and business teams.", here: false, link: cta("See formats →", "#formats", "link") },
      { title: "AI Enablement & AI-DLC", description: "Monthly or bi-weekly programmes that move a company onto AI, role by role, including AI-driven development.", here: true },
      { title: "College & School Programmes", description: "Institutional collaborations, industry-readiness courses, career kits and AI Foundations for Schools.", here: false, link: cta("See courses →", "#workshops", "link") },
      { title: "Build-with-you Automation", description: "Your own agents, automations and website with a headless CMS, built alongside your team.", here: false, link: cta("Talk to me →", "/contact", "link") },
    ]),
    footLink: cta("Need an AI engineer? Solutions profile →", "/portfolio/ai-solutions-engineer", "link"),
  },

  // 5.12 why me
  whyMe: {
    anchorId: "why",
    eyebrow: "Why learn with me",
    title: "I build what I *teach*",
    intro: "Every session draws on AI systems I have designed and shipped, not just tools I have read about.",
    items: keyed("wm", [
      { icon: "code", title: "Engineer first", description: "10+ years in engineering. I teach agents, RAG, AI-DLC and headless web apps from systems I have built." },
      { icon: "graduation", title: "Teaching since 2010", description: "Started at NIIT; 1,000+ learners since, across companies, institutes and classrooms." },
      { icon: "document", title: "Every level, one coach", description: "School students, college cohorts, business staff and engineers, each at the right depth." },
      { icon: "shield", title: "Responsible by default", description: "Approved tools, data-handling rules and usage guidelines in every programme. Certified ScrumMaster." },
    ]),
  },

  // 5.14 CTA band (drops cb2, the Gate6 case-study link)
  ctaBand: {
    title: "Planning AI training for your team, college or school?",
    text: "Tell me who will attend, how many people, and the tools you use. I'll reply with a format and a draft agenda.",
    ctas: ctas("cb", [
      cta("Book a discovery call", "/contact", "primary"),
      cta("Call or WhatsApp 9584254666", "tel:+919584254666"),
      cta("Email me", "mailto:niharikadhande1@gmail.com"),
    ]),
  },

  // 5.13 FAQ (drops fq5 and its case-study link)
  faq: {
    anchorId: "faq",
    title: "Frequently asked questions",
    items: keyed("fq", [
      { question: "Do participants need coding skills?", answer: "No for AI & GenAI, no-code and school programmes. Low-code needs comfort with apps, not code. AI development, AI-DLC and web-app tracks need coding." },
      { question: "Can you tailor sessions to our tools?", answer: "Yes. Every engagement starts with a discovery call, and labs use your approved platform and real tasks." },
      { question: "Do you work with colleges and schools?", answer: "Yes: talks, industry-readiness programmes, 3- and 6-month courses, career kits for students, and AI Foundations for Classes 5–12." },
      { question: "On-site or online?", answer: "Both. On-site across India, online anywhere." },
      { question: "What do participants keep?", answer: "Prompt libraries, templates, handbooks, Colab notebooks, usage guidelines and, in technical tracks, working agents, apps and code." },
      { question: "Can you train several departments at once?", answer: "Yes. A recent 6-day programme trained MIS, Design, Accounts, Sales, Pre-sales and Administration teams together." },
      { question: "Can you also build the solution?", answer: "Yes. I build agents, RAG bots, automations and web apps with your team, so training and delivery move together." },
    ]),
  },
};

// 5.5 courses header (anchor stays "workshops"); 5.9 collaborations header.
const offeringsHead = {
  eyebrow: "Courses & programmes",
  title: "Pick the programme that fits your *team*",
  intro: "Every course is hands-on. Participants work on real tasks and leave with prompts, templates, code or a portfolio they keep.",
  anchorId: "workshops",
};
const institutesHead = {
  anchorId: "institutes",
  eyebrow: "Collaborations",
  title: "Institutional *collaborations*",
  intro: "Companies, training institutes and classrooms I have taught for, since 2010.",
};

// ---------- 6. courses ----------

const existingCourses: { id: string; segments: Seg[]; order: number }[] = [
  { id: "workshop-build-your-own-mcp-server", segments: ["corporates", "colleges"], order: 60 },
  { id: "workshop-generative-ai-and-python-basics", segments: ["colleges", "corporates"], order: 80 },
  { id: "workshop-generative-ai-engineer-program", segments: ["colleges"], order: 110 },
];

// Owner decision (20 Dec 2026): these two stay in Sanity but are not shown on
// this page yet; add them to "Courses on this page" in Studio later.
const heldBack = new Set(["workshop-build-your-own-mcp-server", "workshop-generative-ai-and-python-basics"]);

type NewCourse = {
  slug: string;
  order: number;
  tone: "green" | "cyan" | "violet";
  coverVariant: number;
  title: string;
  coverTitle: string;
  category: "Technical" | "Tech + non-tech";
  segments: Seg[];
  description: string;
  highlights: string[];
  idealFor: string[];
  tags: string[];
  modules: { title: string; note: string; modules: string[] }[];
  formats: string[];
  outcome?: string;
};

const newCourses: NewCourse[] = [
  {
    slug: "ai-at-work-for-every-team", order: 10, tone: "green", coverVariant: 1,
    title: "AI at Work for Every Team", coverTitle: "AI at work for *every team*", category: "Tech + non-tech", segments: ["corporates"],
    description: "Department-wise AI training for MIS, sales, marketing, accounts and HR. Each team practises on its own tasks and leaves with its own prompt library and safe-use rules.",
    highlights: ["1-day workshop or 4-week programme", "Department-wise tracks", "Prompt library per team"],
    idealFor: ["Whole companies", "Department heads", "Operations teams"],
    tags: ["Claude", "ChatGPT", "Gemini", "Google Workspace", "Microsoft 365", "NotebookLM", "Gamma"],
    modules: [
      { title: "Foundations", note: "No code needed", modules: ["How LLMs think, and where they go wrong", "Prompt patterns that give the same quality every time", "Safe use: what never goes into an AI tool"] },
      { title: "Apply in your department", note: "Hands-on on real tasks", modules: ["Documents, emails and reports", "Data and Excel analysis", "Meetings, notes and research with NotebookLM", "Presentations with Gamma and Copilot", "Build your team's prompt library"] },
    ],
    formats: ["Workshop · 1 day", "Programme · 4 weeks, weekly"],
  },
  {
    slug: "claude-code-and-ai-dlc", order: 20, tone: "cyan", coverVariant: 2,
    title: "Claude Code & AI-DLC for Engineering Teams", coverTitle: "Claude Code & *AI-DLC*", category: "Technical", segments: ["corporates", "colleges"],
    description: "Role-based tracks for developers, QA, BA/PM and designers, with agents per role and shared projects and repos. Teams learn to run requirements, design, build, test and docs with AI and human sign-off.",
    highlights: ["2-day workshop or 6–9 week programme", "4 role-based tracks", "Agents per role"],
    idealFor: ["Developers", "QA engineers", "BA / PM", "Designers"],
    tags: ["Claude Code", "MCP", "Skills", "BMAD", "Spec-driven", "GitHub Copilot", "Codex"],
    modules: [
      { title: "Set up", note: "Every role", modules: ["Claude Code, Projects, Skills and Connectors", "Context files, rules and shared repos", "Review, testing and safe-use habits"] },
      { title: "AI-DLC in practice", note: "Code", modules: ["Requirements and specs with BMAD", "Design and architecture with AI", "Build and refactor with Claude Code and Codex", "Tests and QA agents", "Docs and handover", "Build your own MCP tools and skills"] },
    ],
    formats: ["Workshop · 2 days", "Programme · 6–9 weeks"],
  },
  {
    slug: "no-code-ai-agents-automation", order: 30, tone: "green", coverVariant: 3,
    title: "Automate Your Work with No-code AI Agents", coverTitle: "Automate your work with *no-code agents*", category: "Tech + non-tech", segments: ["corporates", "colleges"],
    description: "Build the automations you now pay someone for: lead follow-ups, reports, content and website updates. Learners build working flows in n8n, Make, Zapier and Power Automate, connected to AI.",
    highlights: ["1-day workshop or 4-week cohort", "Build 3+ working automations", "No coding needed"],
    idealFor: ["Operations", "Marketing", "Founders", "Freelancers"],
    tags: ["n8n", "Make", "Zapier", "Power Automate", "Google AI Studio"],
    modules: [
      { title: "Think in workflows", note: "No code needed", modules: ["Find the repeat work worth automating", "Triggers, actions and data between apps", "Where AI fits inside a flow"] },
      { title: "Build", note: "Low-code", modules: ["Email and lead follow-up flow", "Report and summary flow", "Content and website update flow with a headless CMS", "Simple AI agent with tools", "Error handling and monitoring"] },
    ],
    formats: ["Workshop · 1 day", "Cohort · 4 weeks"],
  },
  {
    slug: "build-once-sell-many-headless-web-apps", order: 40, tone: "cyan", coverVariant: 4,
    title: "Build Once, Sell Many: Headless Web Applications with a CMS", coverTitle: "Build once, *sell many*", category: "Technical", segments: ["corporates", "colleges"],
    description: "Build full web applications fast with AI-assisted coding — not only static sites. Frontend and backend stay independent and a headless CMS holds the content, so one build plugs into different backends and is sold to many clients.",
    highlights: ["2-day workshop or 6-week cohort", "Frontend and backend kept independent", "A reusable, sellable app template"],
    idealFor: ["Freelancers", "Developers", "Small agencies", "Final-year students"],
    tags: ["Headless CMS", "AI-assisted coding", "Frontend", "Backend", "APIs", "Cloud deploy"],
    modules: [
      { title: "Architecture", note: "Plan before you code", modules: ["Why headless: content, frontend and backend as separate parts", "Content modelling in a headless CMS", "API contracts so any backend can plug in", "AI-assisted coding workflow"] },
      { title: "Build & ship", note: "Code", modules: ["Frontend built from CMS content", "Backend services and database", "Swap the backend without touching the frontend", "Forms, auth and SEO basics", "Deploy with preview builds", "Re-skin the same app for a second client"] },
    ],
    formats: ["Workshop · 2 days", "Cohort · 6 weeks, 2 sessions a week"],
    outcome: "A working, deployed web app template you can reuse and sell.",
  },
  {
    slug: "developer-career-kit", order: 50, tone: "violet", coverVariant: 5,
    title: "Developer Career Kit: Resume, Portfolio, GitHub & LinkedIn with AI", coverTitle: "Your developer *career kit*", category: "Tech + non-tech", segments: ["colleges", "corporates"],
    description: "Build an ATS-ready resume, a portfolio website, a GitHub profile recruiters read, and a LinkedIn presence run with GenAI, MCPs and connectors — so the right jobs and clients find you.",
    highlights: ["1-day workshop or 4-week cohort", "Resume + portfolio site + GitHub + LinkedIn", "LinkedIn with MCPs and connectors"],
    idealFor: ["Students", "Job seekers", "Developers", "Trainers and freelancers"],
    tags: ["Claude", "ChatGPT", "GitHub", "LinkedIn", "MCP"],
    modules: [
      { title: "Get found", note: "No code needed", modules: ["Read a job description like a recruiter", "ATS-ready resume written with AI, in your own voice", "LinkedIn headline, About and Featured that match your target role", "A content plan you can keep up"] },
      { title: "Show your work", note: "Low-code + code", modules: ["Portfolio website on a headless CMS, deployed free", "GitHub profile README and pinned project repos", "Case studies with diagrams, not just code", "LinkedIn posting with AI, MCPs and connectors", "Weekly job-reach routine"] },
    ],
    formats: ["Workshop · 1 day", "Cohort · 4 weeks", "1:1 coaching · on request"],
  },
  {
    slug: "industry-ready-genai-colleges", order: 70, tone: "violet", coverVariant: 6,
    title: "Industry-Ready GenAI for Colleges", coverTitle: "Industry-ready *GenAI*", category: "Technical", segments: ["colleges"],
    description: "AI-assisted coding, GenAI and Python basics with a capstone every month, so students can read and check the code AI writes and join a team ready from day one.",
    highlights: ["2–4 week programme or 3-month course", "Capstone every month", "Built around college syllabi"],
    idealFor: ["Engineering and AIML students", "Training and placement cells", "Faculty"],
    tags: ["Claude Code", "GitHub Copilot", "Python", "Google Colab", "RAG"],
    modules: [
      { title: "Foundations", note: "No-code + code", modules: ["How LLMs and GenAI work", "Python you need to read AI-written code", "Prompting for code"] },
      { title: "Build", note: "Code", modules: ["AI-assisted coding with copilots", "A RAG chatbot", "An AI agent with tools", "Capstone and portfolio write-up"] },
    ],
    formats: ["Industry-readiness · 2–4 weeks", "Course · 3 months, 2–3 days a week"],
  },
  {
    slug: "ai-foundations-for-schools", order: 90, tone: "green", coverVariant: 7,
    title: "AI Foundations for Schools", coverTitle: "AI foundations *for schools*", category: "Tech + non-tech", segments: ["schools"],
    description: "Classes 5–12 learn what AI is, how it uses data and how to use it safely, with depth growing by class. Starts with unplugged games, moves to no-code tools and basic code.",
    highlights: ["1-hour session, 3-month or 6-month programme", "Depth grows by class", "Unplugged activities"],
    idealFor: ["Schools", "Principals", "Parent sessions"],
    tags: ["AI basics", "Data & patterns", "Computer vision", "No-code AI", "Safe AI use"],
    modules: [
      { title: "Understand AI", note: "Unplugged, no devices", modules: ["What AI is and isn't", "Sorting and classifying data as a game", "How a computer sees an image"] },
      { title: "Use AI well", note: "No-code + basic code", modules: ["Asking AI good questions", "Checking AI answers", "Safe and responsible AI use", "A first small AI project", "Careers and streams that use AI"] },
    ],
    formats: ["Session · 1 hour", "Programme · 3 months", "Programme · 6 months"],
  },
];

const courseDoc = (c: NewCourse) => ({
  _id: `drafts.workshop-${c.slug}`,
  _type: "workshop",
  title: c.title,
  slug: { _type: "slug", current: c.slug },
  order: c.order,
  topicKey: c.slug,
  version: "1.0",
  category: c.category,
  coverTitle: c.coverTitle,
  coverVariant: c.coverVariant,
  tone: c.tone,
  segments: c.segments,
  tags: c.tags,
  highlights: c.highlights,
  description: c.description,
  idealFor: c.idealFor,
  modules: c.modules.map((m, i) => ({ _key: `mg${i}`, _type: "moduleGroup", ...m })),
  // "Workshop · 1 day" → name "Workshop", duration "1 day". Nothing else is
  // known about these formats, so no mode, schedule or timeline is written.
  programs: c.formats.map((f, i) => {
    const [name, duration] = f.split(" · ");
    return { _key: `pg${i}`, _type: "program", name, ...(duration ? { duration } : {}) };
  }),
  ...(c.outcome ? { sessionFormat: { outcome: c.outcome } } : {}),
  resources: [],
});

const allCourseIds = [
  ...newCourses.map((c) => ({ id: `workshop-${c.slug}`, order: c.order })),
  ...existingCourses.map((c) => ({ id: c.id, order: c.order })),
]
  .filter((c) => !heldBack.has(c.id))
  .sort((a, b) => a.order - b.order);

// The new courses exist only as drafts, so the references are weak until
// they are published (same as Studio does for an unpublished target).
const courseRefs = allCourseIds.map((c, i) => ({
  _key: `co${i}`,
  _type: "reference",
  _ref: c.id,
  _weak: true,
  _strengthenOnPublish: { type: "workshop" },
}));

// 5.9 Brand Concepts as a collaboration (the page reads institute documents).
const brandConcepts = {
  _id: "drafts.institute-brand-concepts",
  _type: "institute",
  name: "Brand Concepts",
  order: 5,
  period: "Corporate · Organisation-wide programme",
  description: "Department-wise AI training for technical and non-technical staff across MIS, sales, marketing, accounts and HR.",
  tags: ["AI at work", "Prompt libraries", "Claude"],
};

// ---------- run ----------

async function main() {
  const ids = [
    PROFILE_ID,
    ...existingCourses.map((c) => c.id),
    ...newCourses.map((c) => `workshop-${c.slug}`),
    "institute-brand-concepts",
    SITE_ID,
    HOME_ID,
    ...clientProofPages,
    ...Object.keys(heroWordFixes),
    ...retiredDrafts,
  ];
  const all = ids.flatMap((id) => [id, `drafts.${id}`]);
  const docs: SanityDocument[] = await client.fetch(`*[_id in $all]`, { all });
  const byId = new Map(docs.map((d) => [d._id, d]));

  // Backups first.
  const dir = join("scripts", "backups", new Date().toISOString().replace(/[:.]/g, "-"));
  if (confirm) mkdirSync(dir, { recursive: true });
  for (const d of docs) {
    if (confirm) writeFileSync(join(dir, `${d._id}.json`), JSON.stringify(d, null, 2));
    console.log(`backup  ${d._id}`);
  }

  const base = byId.get(`drafts.${PROFILE_ID}`) ?? byId.get(PROFILE_ID);
  if (!base) throw new Error(`${PROFILE_ID} not found`);
  console.log(`profile starts from ${base._id}`);

  const { _rev, _createdAt, _updatedAt, ...baseFields } = base;
  void _rev; void _createdAt; void _updatedAt;
  const b = baseFields as Record<string, Record<string, unknown> | undefined>;
  const profile = {
    ...baseFields,
    ...profileFields,
    _id: `drafts.${PROFILE_ID}`,
    _type: "portfolioProfile",
    // Keep the old offering items (unused on this page) and institute items
    // (the page reads institute documents); replace only the headings.
    offerings: { ...b.offerings, ...offeringsHead, courses: courseRefs },
    institutes: { ...b.institutes, ...institutesHead },
    // The old Gate6 case study lived here; this page no longer has one.
    featuredProject: undefined,
  };

  const tx = client.transaction();
  tx.createOrReplace(profile);
  for (const c of existingCourses) {
    const draftId = `drafts.${c.id}`;
    if (!byId.has(draftId)) {
      const pub = byId.get(c.id);
      if (!pub) throw new Error(`${c.id} not found`);
      const { _rev: r, ...rest } = pub;
      void r;
      tx.createIfNotExists({ ...rest, _id: draftId });
    }
    tx.patch(draftId, (p) => p.set({ segments: c.segments, order: c.order }));
    console.log(`patch   ${draftId}  segments=${c.segments.join(",")} order=${c.order}`);
  }
  for (const c of newCourses) {
    const doc = courseDoc(c);
    if (byId.has(doc._id) || byId.has(doc._id.replace("drafts.", ""))) console.log(`replace ${doc._id}`);
    else console.log(`create  ${doc._id}`);
    tx.createOrReplace(doc);
  }
  {
    const draftId = `drafts.${HOME_ID}`;
    if (!byId.has(draftId)) {
      const pub = byId.get(HOME_ID);
      if (!pub) throw new Error(`${HOME_ID} not found`);
      const { _rev: r, ...rest } = pub;
      void r;
      tx.createIfNotExists({ ...rest, _id: draftId });
    }
    tx.patch(draftId, (p) => p.set({ 'paths[_key=="d3"].proof': homeTrainingProof }));
    console.log(`patch   ${draftId}  paths[d3].proof`);
  }
  for (const id of clientProofPages) {
    const draftId = `drafts.${id}`;
    if (!byId.has(draftId)) {
      const pub = byId.get(id);
      if (!pub) throw new Error(`${id} not found`);
      const { _rev: r, ...rest } = pub;
      void r;
      tx.createIfNotExists({ ...rest, _id: draftId });
    }
    tx.patch(draftId, (p) => p.set({ "circuit.proofAreClients": true }));
    console.log(`patch   ${draftId}  circuit.proofAreClients=true`);
  }
  for (const [id, w] of Object.entries(heroWordFixes)) {
    const draftId = `drafts.${id}`;
    if (!byId.has(draftId)) {
      const pub = byId.get(id);
      if (!pub) throw new Error(`${id} not found`);
      const { _rev: r, ...rest } = pub;
      void r;
      tx.createIfNotExists({ ...rest, _id: draftId });
    }
    tx.patch(draftId, (p) => p.set({ "circuit.wordLead": w.wordLead, "circuit.wordAccent": w.wordAccent }));
    console.log(`patch   ${draftId}  word=${w.wordLead}${w.wordAccent}`);
  }
  for (const id of retiredDrafts) {
    if (byId.has(id)) throw new Error(`${id} is published; unpublish it in Studio first`);
    if (byId.has(`drafts.${id}`)) {
      tx.delete(`drafts.${id}`);
      console.log(`delete  drafts.${id}`);
    }
  }
  tx.createOrReplace(brandConcepts);
  {
    const draftId = `drafts.${SITE_ID}`;
    if (!byId.has(draftId)) {
      const pub = byId.get(SITE_ID);
      if (!pub) throw new Error(`${SITE_ID} not found`);
      const { _rev: r, ...rest } = pub;
      void r;
      tx.createIfNotExists({ ...rest, _id: draftId });
    }
    tx.patch(draftId, (p) => p.set({ trainingMethod, collaborations, showCollaboratorLogos: false }));
    console.log(`patch   ${draftId}  trainingMethod=${trainingMethod.handsOn}/${trainingMethod.theory}`);
  }
  console.log(`create  ${brandConcepts._id}`);
  console.log(`courses on page: ${allCourseIds.map((c) => c.id.replace("workshop-", "")).join(", ")}`);

  if (!confirm) {
    console.log("\nDry run: nothing written. Add --confirm to write the drafts.");
    return;
  }
  const res = await tx.commit({ visibility: "sync" });
  console.log(`\nWrote ${res.results.length} drafts (transaction ${res.transactionId}). Backups: ${dir}`);
  console.log("Nothing is published. Review in Studio, then publish.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
