import { createFileRoute } from "@tanstack/react-router";
import { Returns } from "@/features/verity/returns";
import { Skeleton } from "@/components/ui/skeleton";
export const Route = createFileRoute("/returns")({
  validateSearch: (s: Record<string, unknown>) => ({
    sku: typeof s["sku"] === "string" ? s["sku"] : "",
    channel: typeof s["channel"] === "string" ? s["channel"] : "",
    detail: s["detail"] === true,
  }),
  head: () => ({
    meta: [
      { title: "Verity" },
      {
        name: "description",
        content:
          "Returns for Breltz in Verity return and revenue intelligence. Synthetic demo data with transparent evidence and human review.",
      },
      { property: "og:title", content: "Verity · Returns" },
      {
        property: "og:description",
        content:
          "Returns for Breltz in Verity return and revenue intelligence. Synthetic demo data with transparent evidence and human review.",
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
  return (
    <Returns
      initialSku={search.sku}
      initialChannel={search.channel}
      initialDetail={search.detail}
    />
  );
}
