import { createFileRoute } from "@tanstack/react-router";
import { HowItWorks } from "@/features/briefready/pages";
import { pageHead } from "@/features/briefready/analysis";
export const Route = createFileRoute("/how-it-works")({
  head: () => pageHead("How It Works"),
  component: HowItWorks,
});
