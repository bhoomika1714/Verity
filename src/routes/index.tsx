import { createFileRoute } from "@tanstack/react-router";
import { Overview } from "@/features/verity/overview";
import { Skeleton } from "@/components/ui/skeleton";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Verity" },
      {
        name: "description",
        content:
          "Overview for Breltz in Verity return and revenue intelligence. Synthetic demo data with transparent evidence and human review.",
      },
      { property: "og:title", content: "Verity · Overview" },
      {
        property: "og:description",
        content:
          "Overview for Breltz in Verity return and revenue intelligence. Synthetic demo data with transparent evidence and human review.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
  pendingComponent: () => (
    <div className="loading-grid">
      {[1, 2, 3].map((n) => (
        <Skeleton key={n} className="h-40" />
      ))}
    </div>
  ),
});
function Page() {
  return <Overview />;
}
