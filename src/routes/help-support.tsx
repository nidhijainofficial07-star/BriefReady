
import { createFileRoute } from "@tanstack/react-router";
import { HelpSupportPage } from "@/features/briefready/pages";
import { pageHead } from "@/features/briefready/analysis";

export const Route = createFileRoute("/help-support")({
  head: () => pageHead("Help & Support"),
  component: HelpSupportPage,
});
