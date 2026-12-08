import { createFileRoute } from "@tanstack/react-router";
import { SettingsPage } from "@/features/briefready/pages";
import { pageHead } from "@/features/briefready/analysis";
export const Route = createFileRoute("/settings")({
  head: () => pageHead("Settings"),
  component: SettingsPage,
});
