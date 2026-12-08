import DocsShell from "../../../components/docs/DocsShell";

// Every course page except the overview: the sidebar grid. The overview
// (../page.tsx) puts the same grid under its full-width circuit hero. A
// route group, so no URL changes.
export default function TrainingDocsLayout({ children }: { children: React.ReactNode }) {
  return <DocsShell>{children}</DocsShell>;
}
