import { createFileRoute } from "@tanstack/react-router";
import { MyBriefs } from "@/features/briefready/pages";
import { pageHead } from "@/features/briefready/analysis";
export const Route = createFileRoute("/briefs")({
  head: () => pageHead("My Briefs"),
  component: MyBriefs,
});
