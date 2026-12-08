import { createFileRoute } from "@tanstack/react-router";
import { ProjectBrief } from "@/features/briefready/pages";
import { pageHead } from "@/features/briefready/analysis";
export const Route = createFileRoute("/project-brief")({
  head: () => pageHead("Editable Project Brief"),
  component: ProjectBrief,
});
