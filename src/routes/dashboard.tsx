import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from "@/features/briefready/pages";
import { pageHead } from "@/features/briefready/analysis";

export const Route = createFileRoute("/dashboard")({
  head: () => pageHead("Dashboard"),
  component: Dashboard,
});