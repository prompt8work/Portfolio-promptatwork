import { defineField } from "sanity";

// Shared SEO fields. Both are optional: without them a page uses its own
// title and summary. Studio warns (never blocks) when a value is outside
// what search results show: titles up to 60 characters including the
// " | PromptAtWork" the site may add, descriptions 140–155 characters.

export const seoTitleField = (group?: string) =>
  defineField({
    name: "seoTitle",
    title: "SEO title",
    type: "string",
    description: "Shown in search results and browser tabs. Up to 60 characters.",
    ...(group ? { group } : {}),
    validation: (r) => r.max(60).warning("Over 60 characters: search results will cut it off."),
  });

export const seoDescriptionField = (group?: string) =>
  defineField({
    name: "seoDescription",
    title: "SEO description",
    type: "text",
    rows: 3,
    description: "Shown under the title in search results. 140–155 characters.",
    ...(group ? { group } : {}),
    validation: (r) =>
      r.custom((v?: string) =>
        !v || (v.length >= 140 && v.length <= 155) ? true : `${v.length} characters; aim for 140–155.`,
      ).warning(),
  });
