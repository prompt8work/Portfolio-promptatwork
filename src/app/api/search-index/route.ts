import { client } from "../../../sanity/lib/client";
import { aiLabNavQuery, blogPostsQuery, trainingsQuery, videosQuery } from "../../../sanity/lib/queries";
import { getWorkshops } from "../../../lib/content";
import { aiLabLabel } from "../../../lib/navigation";
import { trainingPath } from "../../../lib/trainings";
import type { SearchItem } from "../../../components/nav/searchEvents";

// The site search panel's index (components/nav/SearchPalette.tsx): every
// published post, course, AI Lab entry and video, newest first within each
// kind. Fetched once, the first time a visitor opens search, so pages don't
// carry it. Same publishing filters as the pages themselves.
export const revalidate = 300;

type Row = { slug: string; title: string; summary?: string };

export async function GET() {
  const [lab, posts, workshops, trainings, videos]: [
    Record<"projects" | "tools" | "experiments" | "prompts" | "automations", Row[]>,
    { slug: string; title: string; category?: string }[],
    Awaited<ReturnType<typeof getWorkshops>>,
    { slug: string; title: string; mode?: string }[],
    { title: string; externalUrl?: string }[],
  ] = await Promise.all([
    client.fetch(aiLabNavQuery),
    client.fetch(blogPostsQuery),
    getWorkshops(),
    client.fetch(trainingsQuery),
    client.fetch(videosQuery),
  ]);

  const labKind = (base: "/ai-lab/work" | "/ai-lab/tools" | "/ai-lab/experiments" | "/ai-lab/prompts" | "/ai-lab/automations", rows: Row[]) =>
    rows.map((r): SearchItem => ({ kind: "AI Lab", title: r.title, href: `${base}/${r.slug}`, meta: aiLabLabel(base) }));

  const items: SearchItem[] = [
    ...posts.map((p, i): SearchItem => ({ kind: "Blog", title: p.title, href: `/blog/${p.slug}`, meta: p.category, recent: i < 2 })),
    ...workshops.map((w, i): SearchItem => ({ kind: "Course", title: w.title, href: trainingPath(w.slug), meta: `Workshop · ${w.category}`, recent: i < 2 })),
    ...trainings.map((t): SearchItem => ({ kind: "Course", title: t.title, href: trainingPath(t.slug), meta: t.mode })),
    ...labKind("/ai-lab/work", lab.projects),
    ...labKind("/ai-lab/automations", lab.automations),
    ...labKind("/ai-lab/prompts", lab.prompts),
    ...labKind("/ai-lab/experiments", lab.experiments),
    ...labKind("/ai-lab/tools", lab.tools),
    ...videos.map((v, i): SearchItem => ({ kind: "Video", title: v.title, href: "/videos", meta: "YouTube", recent: i < 1 })),
  ];

  return Response.json(items);
}
