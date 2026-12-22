import type { Metadata } from "next";
import Link from "next/link";
import PageTransition from "../../components/PageTransition";
import DocsArticle from "../../components/docs/DocsArticle";
import Callout from "../../components/docs/Callout";
import DocsShell from "../../components/docs/DocsShell";
import SubpageHero from "../../components/hero/SubpageHero";
import { CourseModulesCard } from "../../components/hero/PageCards";
import { StaggerGrid, StaggerItem } from "../../components/motion/StaggerGrid";
import CourseCard, { type CourseCardData } from "../../components/training/CourseCard";
import TrainingGrid from "../../components/training/TrainingGrid";
import InstituteCarousel from "../../components/training/InstituteCarousel";
import CollaborationCount from "../../components/training/CollaborationCount";
import AiToolsSection from "../../components/training/AiToolsSection";
import TeamsBand from "../../components/training/TeamsBand";
import { client } from "../../sanity/lib/client";
import { trainingsQuery } from "../../sanity/lib/queries";
import { getBlock, getHeroPerson, getInstitutes, getPage, getSiteSettings, getWorkshops } from "../../lib/content";
import { buildMetadata, buildBreadcrumbJsonLd } from "../../lib/site";
import JsonLd from "../../components/JsonLd";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("training");
  return buildMetadata({ title: page.seoTitle ?? "", description: page.seoDescription ?? "", path: "/training", keywords: page.seoKeywords });
}

// Interim revalidation strategy until the Sanity webhook is wired up.
export const revalidate = 60;

const h2 = "font-sans text-[26px] font-semibold tracking-[-0.02em] text-ink scroll-mt-28";
const lead = "text-[15.5px] leading-[1.75] text-muted";

// All copy is the "Courses (/training)" Page document; workshops, institutes
// and the AI tools list are their own Sanity documents, and cohort courses
// open for registration are "Training" documents.
export default async function TrainingPage() {
  const [courses, page, workshops, institutes, settings, person]: [
    CourseCardData[],
    Awaited<ReturnType<typeof getPage>>,
    Awaited<ReturnType<typeof getWorkshops>>,
    Awaited<ReturnType<typeof getInstitutes>>,
    Awaited<ReturnType<typeof getSiteSettings>>,
    Awaited<ReturnType<typeof getHeroPerson>>,
  ] = await Promise.all([client.fetch(trainingsQuery), getPage("training"), getWorkshops(), getInstitutes(), getSiteSettings(), getHeroPerson()]);
  const c = page.circuit;
  // The hero card's workshop: the Circuit hero's "Featured workshop", else the first one.
  const featuredSlug: string | null = c?.featuredWorkshop?._ref
    ? await client.fetch(`*[_id == $id][0].slug.current`, { id: c.featuredWorkshop._ref })
    : null;
  const featured = workshops.find((w) => w.slug === featuredSlug) ?? workshops[0];
  const workshopsBlock = getBlock(page, "workshops");
  const coursesBlock = getBlock(page, "courses");
  const institutesBlock = getBlock(page, "institutes");
  const helpBlock = getBlock(page, "help");

  return (
    <PageTransition>
      <JsonLd data={buildBreadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Courses", path: "/training" }])} />
      <main>
        <SubpageHero
          id="training"
          circuit={c}
          person={person}
          fallbackTitle={page.title}
          card={c && featured && <CourseModulesCard circuit={c} workshop={featured} />}
        />
        <DocsShell as="div">
            <DocsArticle>
              <div className="flex flex-col gap-14">
                <section id="free" className="flex flex-col gap-5 scroll-mt-28">
                  <div className="flex flex-col gap-2">
                    <h2 id="workshops" className={h2}>
                      {workshopsBlock?.title}
                    </h2>
                    {workshopsBlock?.text && <p className={lead}>{workshopsBlock.text}</p>}
                  </div>
                  <TrainingGrid workshops={workshops} />
                </section>

                <section className="flex flex-col gap-5">
                  <h2 id="courses" className={h2}>
                    {coursesBlock?.title}
                  </h2>
                  {courses.length === 0 ? (
                    <div className="border border-line rounded-2xl p-8 text-center bg-card">
                      <p className="text-muted">No courses open for registration right now — check back soon.</p>
                    </div>
                  ) : (
                    <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      {courses.map((c) => (
                        <StaggerItem key={c.slug}>
                          <CourseCard course={c} />
                        </StaggerItem>
                      ))}
                    </StaggerGrid>
                  )}
                </section>

                <section className="flex flex-col gap-5">
                  <div className="flex flex-col gap-2">
                    <h2 id="institutes" className={h2}>
                      {institutesBlock?.title}
                    </h2>
                    {institutesBlock?.text && <p className={lead}>{institutesBlock.text}</p>}
                  </div>
                  {/* Collaborator names and logos stay hidden until Site settings turns them on. */}
                  {settings.showCollaboratorLogos ? (
                    <InstituteCarousel items={institutes} />
                  ) : (
                    <CollaborationCount count={settings.collaborations} />
                  )}
                </section>

                <AiToolsSection tools={settings.aiTools} block={getBlock(page, "ai-tools")} />

                <TeamsBand block={getBlock(page, "teams")} />

                {helpBlock && (
                  <Callout title={helpBlock.title ?? ""}>
                    {helpBlock.ctas?.[0] && <Link href={helpBlock.ctas[0].href}>{helpBlock.ctas[0].label}</Link>} {helpBlock.text}
                  </Callout>
                )}
              </div>
            </DocsArticle>
        </DocsShell>
      </main>
    </PageTransition>
  );
}
