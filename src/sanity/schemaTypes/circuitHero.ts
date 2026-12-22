import { defineArrayMember, defineField, defineType } from "sanity";

// The words of the circuit hero (design/promptatwork-hero-redesign) on Home,
// Courses, AI Lab and Blog. Used as the "circuit" field of the Home page
// and of the Page documents "training", "ai-lab" and "blog". The drawing
// itself (traces, timings, layout) is code; everything a visitor reads is
// here. A field left empty is left out of the page.

const cta = defineArrayMember({
  type: "object",
  name: "cta",
  fields: [
    defineField({ name: "label", type: "string", validation: (r) => r.required() }),
    defineField({ name: "href", type: "string", validation: (r) => r.required() }),
  ],
  preview: { select: { title: "label", subtitle: "href" } },
});

export default defineType({
  name: "circuitHero",
  title: "Circuit hero",
  type: "object",
  fieldsets: [
    { name: "word", title: "Written word and stage labels", options: { collapsible: true } },
    { name: "proof", title: "Proof line", options: { collapsible: true } },
    { name: "card", title: "Hero card", options: { collapsible: true } },
    { name: "phone", title: "Phone layout", options: { collapsible: true, collapsed: true } },
  ],
  fields: [
    defineField({ name: "headline", title: "Headline (h1)", type: "string", validation: (r) => r.required() }),
    defineField({
      name: "headlineAccent",
      title: "Gradient part of the headline",
      type: "string",
      description: "Must appear word for word inside the headline.",
      validation: (r) =>
        r.custom((accent, ctx) => {
          const headline = (ctx.parent as { headline?: string } | undefined)?.headline ?? "";
          return !accent || headline.includes(accent) ? true : "Not found in the headline";
        }),
    }),
    defineField({ name: "sub", title: "Sub line", type: "text", rows: 3 }),
    defineField({ name: "ctas", title: "Buttons", type: "array", of: [cta], validation: (r) => r.max(2) }),
    defineField({
      name: "stats",
      title: "Stats (home)",
      type: "array",
      validation: (r) => r.max(2),
      of: [
        defineArrayMember({
          type: "object",
          name: "stat",
          fields: [
            defineField({ name: "value", type: "string", description: 'e.g. "10+ years"' }),
            defineField({ name: "label", type: "string" }),
            defineField({ name: "shortValue", title: "Phone value", type: "string", description: 'e.g. "10+ yrs"' }),
            defineField({ name: "shortLabel", title: "Phone label", type: "string" }),
          ],
          preview: { select: { title: "value", subtitle: "label" } },
        }),
      ],
    }),

    defineField({ name: "wordLead", title: "Word, first part", type: "string", fieldset: "word", description: 'e.g. "prompt"' }),
    defineField({ name: "wordAccent", title: "Word, accent part", type: "string", fieldset: "word", description: 'e.g. "atwork"' }),
    defineField({
      name: "stageLabels",
      title: "Stage labels, top to bottom",
      type: "array",
      of: [{ type: "string" }],
      fieldset: "word",
      validation: (r) => r.length(5),
    }),

    defineField({ name: "proofLabel", type: "string", fieldset: "proof", description: 'e.g. "TRUSTED BY TEAMS AT"' }),
    defineField({ name: "proofNames", type: "array", of: [{ type: "string" }], fieldset: "proof" }),
    defineField({
      name: "proofAreClients",
      title: "These names are clients or collaborators",
      type: "boolean",
      fieldset: "proof",
      description: "Hidden while Site settings → Show collaborator names and logos is off. Leave unticked for tool names.",
    }),
    defineField({
      name: "proofLink",
      title: "Proof link (instead of names)",
      type: "object",
      fieldset: "proof",
      fields: [defineField({ name: "label", type: "string" }), defineField({ name: "href", type: "string" })],
    }),

    defineField({ name: "cardTitle", title: "Card title", type: "string", fieldset: "card" }),
    defineField({ name: "cardKicker", title: "Card kicker", type: "string", fieldset: "card" }),
    defineField({ name: "cardBadge", title: "Card pill", type: "string", fieldset: "card", description: 'e.g. "ENROLLING"' }),
    defineField({ name: "cardFootnote", title: "Card footnote", type: "text", rows: 2, fieldset: "card" }),
    defineField({
      name: "cardProgress",
      title: "Card progress bar (%)",
      type: "number",
      fieldset: "card",
      validation: (r) => r.min(0).max(100),
    }),
    defineField({
      name: "featuredWorkshop",
      title: "Featured workshop (Courses card)",
      type: "reference",
      to: [{ type: "workshop" }],
      fieldset: "card",
    }),

    defineField({ name: "mobileSub", title: "Phone sub line", type: "text", rows: 3, fieldset: "phone" }),
    defineField({ name: "mobileStepEyebrow", title: "Step 01 eyebrow", type: "string", fieldset: "phone" }),
    defineField({ name: "mobileStepTitle", title: "Step 01 heading", type: "string", fieldset: "phone" }),
    defineField({
      name: "railSections",
      title: "Section names (home: rail, section pill and sheet)",
      type: "array",
      fieldset: "phone",
      of: [
        defineArrayMember({
          type: "object",
          name: "railSection",
          fields: [
            defineField({ name: "label", type: "string", description: 'Sheet row, e.g. "What I build"' }),
            defineField({ name: "short", type: "string", description: 'Section pill, e.g. "BUILD"' }),
          ],
          preview: { select: { title: "label", subtitle: "short" } },
        }),
      ],
    }),
    defineField({ name: "connectTitle", title: "Connect step heading", type: "string", fieldset: "phone" }),
    defineField({ name: "connectText", title: "Connect step text", type: "text", rows: 3, fieldset: "phone" }),
  ],
});
