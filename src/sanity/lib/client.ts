import { createClient } from "next-sanity";
import { apiVersion, dataset, projectId } from "../env";

// Local review of unpublished drafts: run `SANITY_PREVIEW_DRAFTS=1 npm run dev`
// and the server reads drafts (with SANITY_API_TOKEN from .env.local) instead
// of published content. Never set it on Vercel. The token is read on the
// server only.
const previewDrafts =
  typeof window === "undefined" && process.env.SANITY_PREVIEW_DRAFTS === "1" && !!process.env.SANITY_API_TOKEN;

export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  // Static generation reads published content only; draft/preview mode
  // (Phase 2 "Draft/preview mode" task) will use a separate client with
  // useCdn: false and the token, once that's built.
  useCdn: !previewDrafts,
  ...(previewDrafts ? { token: process.env.SANITY_API_TOKEN, perspective: "drafts" as const } : {}),
});
