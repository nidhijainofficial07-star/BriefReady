import { createFileRoute } from "@tanstack/react-router";
import { AnalysisPage } from "@/features/briefready/pages";
import { pageHead } from "@/features/briefready/analysis";
export const Route = createFileRoute("/analysis")({
  head: () => pageHead("Analysis Results"),
  component: AnalysisPage,
});
