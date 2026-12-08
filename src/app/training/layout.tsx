import SiteFooter from "../../components/SiteFooter";
import { AiLabNavProvider, type DocsGroup } from "../../components/docs/AiLabNavContext";
import { client } from "../../sanity/lib/client";
import { trainingsQuery } from "../../sanity/lib/queries";
import { trainingCategories, trainingPath } from "../../lib/trainings";
import { getWorkshops } from "../../lib/content";

// Interim revalidation strategy until the Sanity webhook is wired up.
export const revalidate = 60;

type CourseRow = { slug: string; title: string; description: string };

/**
 * The Training hub, built on the AI Lab's docs shell: one persistent
 * sidebar with a group per audience category (workshops from Sanity)
 * plus the cohort courses open for registration (Sanity). Each page renders
 * <PageTransition><DocsArticle>…</DocsArticle></PageTransition>.
 */
export default async function TrainingLayout({ children }: LayoutProps<"/training">) {
  const [courses, trainings]: [CourseRow[], Awaited<ReturnType<typeof getWorkshops>>] = await Promise.all([
    client.fetch(trainingsQuery),
    getWorkshops(),
  ]);

  const groups: DocsGroup[] = [
    {
      title: "Getting started",
      href: "/training",
      items: [{ title: "Overview", href: "/training", summary: "Every workshop, course and institute in one place." }],
    },
    ...trainingCategories.map((c) => ({
      title: c.label,
      href: `/training?category=${c.slug}`,
      items: trainings
        .filter((t) => t.category === c.label)
        .map((t) => ({ title: t.title, href: trainingPath(t.slug), summary: t.description })),
    })),
    {
      title: "Cohort courses",
      href: "/training#courses",
      items: courses.map((c) => ({ title: c.title, href: trainingPath(c.slug), summary: c.description })),
    },
  ].filter((g) => g.title === "Getting started" || g.items.length > 0);

  return (
    <div className="min-h-screen flex flex-col">
      <AiLabNavProvider groups={groups} label="Training">
        {/* The sidebar grid is in (docs)/layout.tsx and, under its hero, in page.tsx. */}
        <div className="flex-1 flex flex-col">{children}</div>
      </AiLabNavProvider>
      <SiteFooter />
    </div>
  );
}
