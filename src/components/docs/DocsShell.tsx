import type { ReactNode } from "react";
import type { PageBlock } from "../../lib/content-types";
import DocsSidebar from "./DocsSidebar";

/**
 * The docs grid: persistent sidebar beside the page column. The AI Lab and
 * Courses sections render it from their (docs) layouts; their index pages
 * render it themselves, under the full-width circuit hero. `as="div"` when
 * the caller already provides <main>.
 */
export default function DocsShell({ cta, as: Tag = "main", children }: { cta?: PageBlock; as?: "main" | "div"; children: ReactNode }) {
  return (
    <div className="flex-1 w-full max-w-[1440px] mx-auto lg:grid lg:grid-cols-[280px_minmax(0,1fr)]">
      <DocsSidebar cta={cta} />
      <Tag className="min-w-0">{children}</Tag>
    </div>
  );
}
