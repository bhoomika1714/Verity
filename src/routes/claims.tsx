import { createFileRoute } from "@tanstack/react-router";
import { Claims } from "@/features/verity/claims";
import { Skeleton } from "@/components/ui/skeleton";
export const Route = createFileRoute("/claims")({
  validateSearch: (s: Record<string, unknown>) => ({
    focus: typeof s["focus"] === "string" ? s["focus"] : "",
  }),
  head: () => ({
    meta: [
      { title: "Verity" },
      {
        name: "description",
        content:
          "Claims and listings for Breltz in Verity return and revenue intelligence. Synthetic demo data with transparent evidence and human review.",
      },
      { property: "og:title", content: "Verity · Claims and listings" },
      {
        property: "og:description",
        content:
          "Claims and listings for Breltz in Verity return and revenue intelligence. Synthetic demo data with transparent evidence and human review.",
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
  const search = Route.useSearch();
  return <Claims focus={search.focus} />;
}
