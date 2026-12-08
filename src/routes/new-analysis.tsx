import { createFileRoute } from "@tanstack/react-router";
import { NewAnalysis } from "@/features/briefready/pages";
import { pageHead } from "@/features/briefready/analysis";
export const Route = createFileRoute("/new-analysis")({
  head: () => pageHead("New Requirement Analysis"),
  component: NewAnalysis,
});
