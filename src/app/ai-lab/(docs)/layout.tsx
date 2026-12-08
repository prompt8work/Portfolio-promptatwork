import DocsShell from "../../../components/docs/DocsShell";
import { getBlock, getPage } from "../../../lib/content";

// Every AI Lab page except the overview: the sidebar grid. The overview
// (../page.tsx) puts the same grid under its full-width circuit hero. A
// route group, so no URL changes.
export default async function AiLabDocsLayout({ children }: { children: React.ReactNode }) {
  const page = await getPage("ai-lab");
  return <DocsShell cta={getBlock(page, "sidebar-cta")}>{children}</DocsShell>;
}
