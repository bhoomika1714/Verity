import { createFileRoute } from "@tanstack/react-router";
import { Campaigns } from "@/features/verity/campaigns";
import { Skeleton } from "@/components/ui/skeleton";
export const Route = createFileRoute("/campaigns")({
  validateSearch: (s: Record<string, unknown>) => ({
    campaign: typeof s["campaign"] === "string" ? s["campaign"] : "",
  }),
  head: () => ({
    meta: [
      { title: "Verity" },
      {
        name: "description",
        content:
          "Campaign performance for Breltz in Verity return and revenue intelligence. Synthetic demo data with transparent evidence and human review.",
      },
      { property: "og:title", content: "Verity · Campaign performance" },
      {
        property: "og:description",
        content:
          "Campaign performance for Breltz in Verity return and revenue intelligence. Synthetic demo data with transparent evidence and human review.",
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
  return <Campaigns initialCampaign={search.campaign} />;
}
