import { createFileRoute } from "@tanstack/react-router";
import { LandingPage } from "@/features/briefready/pages";
import { pageHead } from "@/features/briefready/analysis";

export const Route = createFileRoute("/")({
  head: () => pageHead("BriefReady | Clarify requirements"),
  component: LandingPage,
});