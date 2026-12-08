import type { Metadata } from "next";
import PageTransition from "../../components/PageTransition";
import SiteFooter from "../../components/SiteFooter";
import Contact from "../../components/contact/Contact";
import { buildMetadata, buildBreadcrumbJsonLd } from "../../lib/site";
import { getPage, getSiteSettings } from "../../lib/content";
import JsonLd from "../../components/JsonLd";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("contact");
  return buildMetadata({ title: page.seoTitle ?? "", description: page.seoDescription ?? "", path: "/contact" });
}

export default async function ContactPage() {
  const [page, settings] = await Promise.all([getPage("contact"), getSiteSettings()]);
  return (
    <PageTransition className="min-h-screen">
      <JsonLd data={buildBreadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Contact", path: "/contact" }])} />
      <main>
        <Contact page={page} settings={{ email: settings.email, linkedin: settings.linkedin, location: settings.location }} />
      </main>
      <SiteFooter />
    </PageTransition>
  );
}
