import type { Metadata } from "next";
import PageTransition from "../../components/PageTransition";
import SiteFooter from "../../components/SiteFooter";
import SectionHeading from "../../components/ui/SectionHeading";
import Reveal from "../../components/motion/Reveal";
import MotionCard from "../../components/motion/MotionCard";
import { StaggerGrid, StaggerItem } from "../../components/motion/StaggerGrid";
import TestimonialForm from "../../components/testimonials/TestimonialForm";
import { getPublishedTestimonials } from "../../supabase/testimonialRepository";
import { buildMetadata, buildBreadcrumbJsonLd } from "../../lib/site";
import { getBlock, getPage } from "../../lib/content";
import JsonLd from "../../components/JsonLd";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("testimonials");
  return buildMetadata({ title: page.seoTitle ?? "", description: page.seoDescription ?? "", path: "/testimonials" });
}

export const revalidate = 60;

export default async function TestimonialsPage() {
  const testimonials = await getPublishedTestimonials();
  const page = await getPage("testimonials");
  const formBlock = getBlock(page, "form");

  return (
    <PageTransition className="min-h-screen">
      <JsonLd data={buildBreadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Testimonials", path: "/testimonials" }])} />
      <main>
        <section className="w-full">
          <div className="max-w-[1100px] mx-auto px-5 sm:px-10 pt-16 sm:pt-20 pb-10">
            <SectionHeading
              level="page"
              eyebrow={page.eyebrow ?? ""}
              title={page.title ?? ""}
              description={page.intro}
              align="start"
            />
          </div>
        </section>

        {testimonials.length > 0 && (
          <section className="w-full">
            <StaggerGrid className="max-w-[1100px] mx-auto px-5 sm:px-10 pb-16 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {testimonials.map((t) => (
                <StaggerItem key={t.id}>
                  <MotionCard className="h-full bg-card border border-line rounded-2xl p-6 flex flex-col gap-4">
                    <p className="text-lg italic text-ink leading-relaxed">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                    <div className="flex items-center gap-3 mt-auto">
                      <span className="w-10 h-10 rounded-full bg-accent-blue/14 flex items-center justify-center font-mono text-xs text-primary shrink-0">
                        {t.name.charAt(0).toUpperCase()}
                      </span>
                      <div>
                        <div className="text-sm font-semibold text-ink">{t.name}</div>
                        {(t.role || t.organization) && (
                          <div className="text-xs text-muted">
                            {[t.role, t.organization].filter(Boolean).join(", ")}
                          </div>
                        )}
                      </div>
                    </div>
                  </MotionCard>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </section>
        )}

        <section className="w-full bg-surface-container">
          <div className="max-w-[700px] mx-auto px-5 sm:px-10 py-16 sm:py-20">
            <Reveal>
              <h2 className="text-2xl font-semibold text-ink mb-2">{formBlock?.title}</h2>
              <p className="text-sm text-muted mb-8">{formBlock?.text}</p>
            </Reveal>
            <Reveal index={1}>
              <TestimonialForm />
            </Reveal>
          </div>
        </section>
      </main>

      <SiteFooter />
    </PageTransition>
  );
}
