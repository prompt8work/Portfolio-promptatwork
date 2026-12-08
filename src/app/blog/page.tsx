import type { Metadata } from "next";
import PageTransition from "../../components/PageTransition";
import SiteFooter from "../../components/SiteFooter";
import SubpageHero from "../../components/hero/SubpageHero";
import { LatestReviewCard, type LatestVideo } from "../../components/hero/PageCards";
import BlogExplorer from "../../components/blog/BlogExplorer";
import { client } from "../../sanity/lib/client";
import { blogPostsQuery, videosQuery } from "../../sanity/lib/queries";
import { buildMetadata, buildBreadcrumbJsonLd } from "../../lib/site";
import { getHeroPerson, getPage } from "../../lib/content";
import { toBlogView, type BlogListPost } from "../../lib/blog-kinds";
import JsonLd from "../../components/JsonLd";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("blog");
  return buildMetadata({ title: page.seoTitle ?? "", description: page.seoDescription ?? "", path: "/blog" });
}

export const revalidate = 60;

export default async function BlogPage() {
  const [posts, page, videos, person]: [BlogListPost[], Awaited<ReturnType<typeof getPage>>, LatestVideo[], Awaited<ReturnType<typeof getHeroPerson>>] =
    await Promise.all([client.fetch(blogPostsQuery), getPage("blog"), client.fetch(videosQuery), getHeroPerson()]);
  const c = page.circuit;

  return (
    <PageTransition className="min-h-screen">
      <JsonLd data={buildBreadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }])} />
      <main>
        <SubpageHero
          id="blog"
          circuit={c}
          person={person}
          fallbackTitle={page.title}
          card={c && <LatestReviewCard circuit={c} post={posts[0]} video={videos[0]} />}
        />
        <section id="latest" className="w-full scroll-mt-24">
          <div className="max-w-[1280px] mx-auto px-5 sm:px-10 pt-16 sm:pt-20 pb-24 sm:pb-28">

            {posts.length === 0 ? (
              <div className="border border-line rounded-2xl p-10 text-center">
                <p className="text-muted">No posts published yet — check back soon.</p>
              </div>
            ) : (
              <BlogExplorer posts={posts.map(toBlogView)} />
            )}
          </div>
        </section>
      </main>
      <SiteFooter />
    </PageTransition>
  );
}
