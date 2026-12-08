import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronRight, FileText, Play } from "lucide-react";
import { client } from "../../sanity/lib/client";
import { blogPostsQuery, videosQuery } from "../../sanity/lib/queries";
import { getHomePage, getSiteSettings } from "../../lib/content";
import { aiLabSections, portfolioSections } from "../../lib/navigation";

// Compact phone/tablet versions of three home sections (context file §10,
// "Home sections"), shown on the rail in place of the desktop layouts
// (AILabSections, Instructor, ContentPreview). Same Sanity content as those
// sections; only the layout changes. Hidden at ≥1241px (.ch-mobile).

const rowCls =
  "flex items-center gap-3 min-h-16 px-3.5 py-3 border-b border-line last:border-b-0 hover:bg-[color-mix(in_srgb,var(--text-primary)_5%,transparent)]";
const kicker = "block font-mono text-[9.5px] tracking-[0.05em] uppercase text-muted";
const listCls = "m-0 p-0 list-none rounded-2xl border border-line bg-card overflow-hidden";
const moreCls = "mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary";

/** 03 · AI Lab: the two profile chips, then the three featured segments as rows. */
export async function PhoneLab() {
  const home = await getHomePage();
  const rows = aiLabSections.filter((s) => ["/ai-lab/work", "/ai-lab/engineering", "/ai-lab/automations"].includes(s.href));
  const profiles = portfolioSections.filter((p) => p.href !== "/portfolio");
  return (
    <div className="ch-mobile">
      <h2 className="ch-rsec-title">{home.aiLabHeading?.title}</h2>
      <div className="flex flex-wrap gap-2 mb-3">
        {profiles.map((p) => (
          <Link key={p.href} href={p.href} className="paw-chip inline-flex items-center min-h-9">
            {p.label}
          </Link>
        ))}
      </div>
      <ul className={listCls}>
        {rows.map((s) => (
          <li key={s.href}>
            <Link href={s.href} className={rowCls}>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-medium">{s.label}</span>
                <span className="block text-[13px] leading-5 text-muted line-clamp-2">{s.description}</span>
              </span>
              <ChevronRight className="w-[18px] h-[18px] shrink-0 text-muted" strokeWidth={1.75} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
      <Link href="/ai-lab" className={moreCls}>
        Open the AI Lab <ArrowRight className="w-4 h-4" aria-hidden="true" />
      </Link>
    </div>
  );
}

/** 04 · Meet Niharika: 72px avatar and heading, the lead paragraph, the fact rows. */
export async function PhoneMeet() {
  const [home, settings] = await Promise.all([getHomePage(), getSiteSettings()]);
  const lead = home.aboutParagraphs?.[0];
  const cta = home.aboutCtas?.[0];
  return (
    <div className="ch-mobile">
      <div className="flex items-center gap-3.5 mb-3">
        <Image
          src="/images/niharika-portrait.jpg"
          alt={`Portrait of ${settings.personName}`}
          width={72}
          height={72}
          className="w-[72px] h-[72px] rounded-full object-cover border-[3px] border-card shrink-0"
          style={{ boxShadow: "var(--hero-card-shadow)" }}
        />
        <h2 className="ch-rsec-title m-0!">{home.aboutHeading}</h2>
      </div>
      {lead && <p className="m-0 mb-3 text-[15px] leading-[23px] text-muted">{lead}</p>}
      {(home.aboutFacts?.length ?? 0) > 0 && (
        <ul className={listCls}>
          {home.aboutFacts.map((f) => (
            <li key={f.title} className={rowCls}>
              <span className="min-w-0">
                <span className={kicker}>{f.sub}</span>
                <span className="block text-[15px] font-medium">{f.title}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
      {cta && (
        <Link href={cta.href} className={moreCls}>
          {cta.label} <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

type Post = { slug: string; title: string; category?: string; coverImage?: string };
type Video = { title: string; thumbnailUrl?: string };

/** 06 · Content: the newest post and video as rows with 96×54 thumbnails. */
export async function PhoneContent() {
  const [posts, videos, home]: [Post[], Video[], Awaited<ReturnType<typeof getHomePage>>] = await Promise.all([
    client.fetch(blogPostsQuery),
    client.fetch(videosQuery),
    getHomePage(),
  ]);
  const post = posts[0];
  const video = videos[0];
  if (!post && !video) return null;

  const thumb = (src: string | undefined, Icon: typeof Play) => (
    <span className="relative w-24 h-[54px] shrink-0 rounded-lg overflow-hidden bg-[var(--well-bg)] grid place-items-center text-[var(--well-meta)]">
      {src && <Image src={src} alt="" aria-hidden="true" fill sizes="96px" className="object-cover" />}
      <Icon className="relative w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
    </span>
  );

  return (
    <div className="ch-mobile">
      <h2 className="ch-rsec-title">{home.contentHeading?.title}</h2>
      <ul className={listCls}>
        {post && (
          <li>
            <Link href={`/blog/${post.slug}`} className={rowCls}>
              {thumb(post.coverImage, FileText)}
              <span className="min-w-0">
                <span className={kicker}>Blog{post.category ? ` · ${post.category}` : ""}</span>
                <span className="block text-[15px] font-medium leading-5 line-clamp-2">{post.title}</span>
              </span>
            </Link>
          </li>
        )}
        {video && (
          <li>
            <Link href="/videos" className={rowCls}>
              {thumb(video.thumbnailUrl, Play)}
              <span className="min-w-0">
                <span className={kicker}>YouTube</span>
                <span className="block text-[15px] font-medium leading-5 line-clamp-2">{video.title}</span>
              </span>
            </Link>
          </li>
        )}
      </ul>
      <Link href="/blog" className={moreCls}>
        View all <ArrowRight className="w-4 h-4" aria-hidden="true" />
      </Link>
    </div>
  );
}
