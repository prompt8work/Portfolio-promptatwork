import { client } from "../sanity/lib/client";
import type { Segment } from "./content-types";
import {
  portfolioAiLabProjectsQuery,
  portfolioProfileBySlugQuery,
  portfolioProfilesQuery,
  portfolioSettingsQuery,
  portfolioSlugsQuery,
} from "../sanity/lib/queries";

// Loaders and types for the Sanity-driven portfolio pages (/portfolio and
// /portfolio/[slug]). Schema: src/sanity/schemaTypes/portfolioProfile.ts.

export type PortfolioImage = { alt?: string; url: string; width: number; height: number };
export type Cta = { _key?: string; label?: string; href?: string; style?: "primary" | "secondary" | "link" };

type SectionHead = { eyebrow?: string; title?: string; intro?: string; anchorId?: string };

export type Offering = {
  _key: string;
  title: string;
  category: string;
  tone?: "cyan" | "green" | "violet";
  thumbStyle?: "banner" | "terminal";
  thumbTitle?: string;
  thumbVariant?: number;
  thumbTools?: string[];
  snippet?: string;
  meta?: string[];
  description?: string;
  footLabel?: string;
  footText?: string;
  link?: Cta;
  /** The offering's own page (trainings: /training/<slug>); links the title and cover. */
  href?: string;
  /** Generated or hand-made cover image; replaces the gradient banner. */
  image?: string;
  /** Trainings: corporates | colleges | schools. */
  segments?: Segment[];
  /** Trainings: the course's module groups, each linking to its place in the course outline. */
  outline?: { title: string; href: string }[];
};

export type Tone = "cyan" | "green" | "violet";
export type WhyIcon = "code" | "graduation" | "document" | "shield" | "target";
export type { Segment };

export type DiagramNode = { _key: string; title: string; detail?: string; tone?: "plain" | "source" | "core" | "output" };

export type PortfolioProfile = {
  seoDescription?: string;
  title: string;
  slug: string;
  summary: string;
  seoTitle?: string;
  heroImage: PortfolioImage;
  heroEyebrow?: string;
  heroHeadline: string;
  heroLead?: string;
  heroCtas?: Cta[];
  heroChecks?: string[];
  heroStripLabel?: string;
  heroLogos?: PortfolioImage[];
  heroChips?: string[];
  profileRole?: string;
  profileTags?: string[];
  profileCtas?: Cta[];
  heroStats?: { _key: string; value: string; label: string; sinceYear?: number }[];
  trainingCategories?: SectionHead & {
    items?: {
      _key: string;
      title: string;
      description?: string;
      segments?: Segment[];
      type?: string;
      icon?: WhyIcon;
      tone?: Tone;
      /** Linked course, resolved by the query (published courses only). */
      course?: { slug: string; title: string } | null;
    }[];
  };
  /** "Trainings as per requirement": custom work from the client's own TOC. */
  customTraining?: SectionHead & {
    forWho?: string[];
    areas?: string[];
    steps?: { _key: string; title: string; text?: string }[];
    showMethod?: boolean;
    cta?: Cta;
  };
  toolGroups?: SectionHead & { groups?: { _key: string; label: string; tools?: string[] }[]; moreLabel?: string };
  formats?: SectionHead & {
    note?: string;
    items?: { _key: string; title: string; duration?: string; bestFor?: string; youGet?: string }[];
  };
  offerings?: SectionHead & { items?: Offering[] };
  /** Training profiles: slugs of the published courses picked in Studio. */
  courseSlugs?: (string | null)[] | null;
  featuredProject?: {
    eyebrow?: string;
    title?: string;
    description?: string;
    tags?: string[];
    link?: Cta;
    diagramRows?: { _key: string; nodes?: DiagramNode[] }[];
    diagramCaption?: string;
  };
  projects?: SectionHead & {
    items?: { _key: string; kind?: string; title: string; description?: string; tags?: string[]; link?: Cta }[];
    closingCard?: { kind?: string; title?: string; description?: string; link?: Cta };
  };
  audience?: SectionHead & { panels?: { _key: string; eyebrow?: string; title: string; intro?: string; points?: string[] }[] };
  process?: SectionHead & { steps?: { _key: string; title: string; description?: string }[]; loopNote?: string };
  stack?: SectionHead & {
    featured?: SectionHead & { items?: { _key: string; name: string; detail?: string }[]; tags?: string[] };
    groups?: { _key: string; title: string; items?: string[] }[];
  };
  institutes?: SectionHead & {
    items?: {
      _key: string;
      name: string;
      logo?: PortfolioImage;
      period?: string;
      description?: string;
      highlightLabel?: string;
      highlightText?: string;
      tags?: string[];
    }[];
  };
  experience?: SectionHead & {
    roles?: { _key: string; role: string; company: string; period: string; major?: boolean; highlights?: string[] }[];
    hideEarlierRoles?: boolean;
    footLink?: Cta;
  };
  /** This page's own service cards; replaces Portfolio settings' services. */
  services?: SectionHead & {
    items?: { _key: string; title: string; description?: string; here?: boolean; link?: Cta }[];
    footLink?: Cta;
  };
  whyMe?: SectionHead & {
    items?: { _key: string; icon?: WhyIcon; title: string; description?: string }[];
  };
  ctaBand?: { title?: string; text?: string; ctas?: Cta[] };
  faq?: SectionHead & { items?: { _key: string; question: string; answer: string; link?: Cta }[] };
};

export type PortfolioCard = Pick<PortfolioProfile, "title" | "slug" | "summary" | "heroEyebrow" | "heroImage" | "profileTags">;

export type PortfolioSettings = {
  landingEyebrow?: string;
  landingTitle: string;
  landingIntro?: string;
  servicesEyebrow?: string;
  servicesTitle?: string;
  servicesIntro?: string;
  services?: { title: string; description?: string; anchor?: string; linkLabel?: string; profileSlug?: string }[];
  earlierRoles: { _key: string; role: string; company: string; period?: string }[];
  credentials: string[];
};

export type AiLabProject = {
  slug: string;
  title: string;
  category?: string;
  summary: string;
  stats?: string[];
  tech?: string[];
  coverImage?: string;
};

export const portfolioPath = (slug: string) => `/portfolio/${slug}`;
export const aiLabProjectPath = (slug: string) => `/ai-lab/work/${slug}`;

export async function getAiLabProjects(): Promise<AiLabProject[]> {
  return client.fetch(portfolioAiLabProjectsQuery);
}

export async function getPortfolioProfile(slug: string): Promise<PortfolioProfile | null> {
  return client.fetch(portfolioProfileBySlugQuery, { slug });
}

export async function getPortfolioProfiles(): Promise<PortfolioCard[]> {
  return client.fetch(portfolioProfilesQuery);
}

export async function getPortfolioSlugs(): Promise<string[]> {
  return client.fetch(portfolioSlugsQuery);
}

export async function getPortfolioSettings(): Promise<PortfolioSettings | null> {
  return client.fetch(portfolioSettingsQuery);
}

/**
 * A stat's value with its tokens filled in: {years} = years since
 * `sinceYear` (2010 → 16 in 2026), {collaborations} = Site settings'
 * collaborations count, so the stats strip and the collaborations card
 * always agree.
 */
export function statValue(s: { value: string; sinceYear?: number }, ctx: { collaborations?: string } = {}, now = new Date()) {
  let v = s.value;
  if (s.sinceYear) {
    const years = String(now.getFullYear() - s.sinceYear);
    v = v.includes("{years}") ? v.replaceAll("{years}", years) : `${years}+`;
  }
  return v.replaceAll("{collaborations}", ctx.collaborations ?? "");
}
