import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { RotateCcw, ArrowRight } from "lucide-react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { Sheet, SheetContent, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { PageTitle, Panel, Tag, Note, Select, Tabs, Empty, chartColors } from "./common";
import { orders, products, colours, summarise, pct, inr, type Order } from "./data";
import { useVerity } from "./state";
export function Returns({
  initialSku = "",
  initialChannel = "",
  initialDetail = false,
}: {
  initialSku?: string;
  initialChannel?: string;
  initialDetail?: boolean;
}) {
  const [filters, setFilters] = useState({
    channel: initialChannel || "All channels",
    sku: initialSku || "All SKUs",
    colour: "All colours",
    payment: "All payments",
    customerType: "All customers",
    type: "Customer-initiated",
    start: "2026-05-01",
    end: "2026-10-31",
  });
  const [tab, setTab] = useState("By SKU");
  const [drawer, setDrawer] = useState(initialDetail ? initialSku || "Commuter 28L" : "");
  const navigate = useNavigate();
  const { assumptions } = useVerity();
  const base = orders.filter(
    (o) =>
      (filters.channel === "All channels" || o.channel === filters.channel) &&
      (filters.sku === "All SKUs" || o.sku === filters.sku) &&
      (filters.colour === "All colours" || o.colour === filters.colour) &&
      (filters.payment === "All payments" || o.payment === filters.payment) &&
      (filters.customerType === "All customers" || o.customerType === filters.customerType) &&
      o.date >= filters.start &&
      o.date <= filters.end,
  );
  const returned = base.filter((o) => o.type === filters.type);
  const set = (key: keyof typeof filters, value: string) =>
    setFilters((p) => ({ ...p, [key]: value }));
  const groups = (key: "sku" | "colour" | "reason" | "theme" | "qc") =>
    [...new Set(base.map((o) => o[key]))]
      .map((name) => {
        const rows = base.filter((o) => o[key] === name);
        const r = rows.filter((o) => o.type === filters.type);
        return {
          name,
          orders: rows.length,
          units: r.length,
          rate: pct(
            r.length,
            filters.type === "RTO"
              ? rows.filter((o) => o.payment === "COD").length
              : rows.filter((o) => o.type !== "RTO").length,
          ),
          value: r.reduce((a, o) => a + o.revenue, 0),
        };
      })
      .filter((x) => x.units > 0)
      .sort((a, b) => b.units - a.units);
  const qc = groups("qc");
  const blocked = returned.filter((o) => o.inTransit);
  const detailBase = base.filter((o) => o.sku === drawer);
  const detailReturns = detailBase.filter((o) => o.type === filters.type);
  return (
    <>
      <PageTitle
        title="Returns"
        subtitle="Separate the return journeys. Find the expectations behind each one."
      >
        <Tag />
      </PageTitle>
      <div className="filters">
        <Select
          label="Channel"
          value={filters.channel}
          onChange={(v) => set("channel", v)}
          options={["All channels", "Website", "Amazon", "Myntra", "Corporate & pop-ups"]}
        />
        <Select
          label="SKU"
          value={filters.sku}
          onChange={(v) => set("sku", v)}
          options={["All SKUs", ...products]}
        />
        <Select
          label="Colour"
          value={filters.colour}
          onChange={(v) => set("colour", v)}
          options={["All colours", ...colours]}
        />
        <Select
          label="Payment"
          value={filters.payment}
          onChange={(v) => set("payment", v)}
          options={["All payments", "Prepaid", "COD"]}
        />
        <Select
          label="Customer type"
          value={filters.customerType}
          onChange={(v) => set("customerType", v)}
          options={["All customers", "First-time", "Repeat"]}
        />
        <Select
          label="Return type"
          value={filters.type}
          onChange={(v) => set("type", v)}
          options={["Customer-initiated", "RTO"]}
        />
        <label className="select-field">
          From
          <input
            aria-label="From date"
            type="date"
            value={filters.start}
            onChange={(e) => set("start", e.target.value)}
          />
        </label>
        <label className="select-field">
          To
          <input
            aria-label="To date"
            type="date"
            value={filters.end}
            onChange={(e) => set("end", e.target.value)}
          />
        </label>
        <Button
          variant="ghost"
          size="sm"
          onClick={() =>
            setFilters({
              channel: "All channels",
              sku: "All SKUs",
              colour: "All colours",
              payment: "All payments",
              customerType: "All customers",
              type: "Customer-initiated",
              start: "2026-05-01",
              end: "2026-10-31",
            })
          }
        >
          <RotateCcw />
          Reset filters
        </Button>
      </div>
      <div className="mini-metrics">
        <div>
          <small>
            Filtered orders <Tag />
          </small>
          <strong>{base.length.toLocaleString("en-IN")}</strong>
        </div>
        <div>
          <small>
            {filters.type} <Tag />
          </small>
          <strong>{returned.length}</strong>
        </div>
        <div>
          <small>
            {filters.type === "RTO" ? "% of shipped COD orders" : "% of delivered units"} <Tag />
          </small>
          <strong>
            {(filters.type === "RTO" ? summarise(base).rtoRate : summarise(base).rate).toFixed(1)}%
          </strong>
        </div>
      </div>
      <Tabs
        values={["By SKU", "By colour", "Reasons", "QC grades", "Return cost and inventory"]}
        value={tab}
        onChange={setTab}
      />
      {!returned.length ? (
        <Empty />
      ) : tab === "By SKU" || tab === "By colour" ? (
        <Panel
          title={`${filters.type} returns ${tab === "By SKU" ? "by SKU" : "by colour"}`}
          aside={<Tag />}
        >
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>{tab === "By SKU" ? "Product / SKU" : "Colour"}</th>
                  <th>Orders</th>
                  <th>Returned units</th>
                  <th>{filters.type === "RTO" ? "RTO / COD" : "Returned / delivered"}</th>
                  <th>Returned value</th>
                  <th>Explore</th>
                </tr>
              </thead>
              <tbody>
                {groups(tab === "By SKU" ? "sku" : "colour").map((g) => (
                  <tr key={g.name}>
                    <td className="cell-title">{g.name}</td>
                    <td>{g.orders}</td>
                    <td>{g.units}</td>
                    <td>{g.rate.toFixed(1)}%</td>
                    <td>{inr(g.value)}</td>
                    <td>
                      <Button
                        variant="link"
                        size="sm"
                        onClick={() =>
                          tab === "By SKU" ? setDrawer(g.name) : set("colour", g.name)
                        }
                      >
                        View details
                        <ArrowRight size={12} />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      ) : tab === "Reasons" ? (
        <div className="chart-grid">
          <ReasonPanel title="Dropdown reasons" rows={groups("reason")} />
          <ReasonPanel title="Structured ticket themes" rows={groups("theme")} />
        </div>
      ) : tab === "QC grades" ? (
        <Panel title="QC grade mix" subtitle="Unused does not mean expectation met" aside={<Tag />}>
          <div className="chart-wrap">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={qc} dataKey="units" nameKey="name" innerRadius={65} outerRadius={90}>
                  {qc.map((g, i) => (
                    <Cell
                      key={g.name}
                      fill={[chartColors.primary, chartColors.blue, chartColors.amber][i % 3]}
                    />
                  ))}
                </Pie>
                <Tooltip formatter={(v: number) => [`${v} units · Illustrative`, "QC units"]} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-legend">
            {qc.map((g) => (
              <span key={g.name}>
                {g.name}: {g.units} <Tag />
              </span>
            ))}
          </div>
          <Note>
            Breltz reports 75–80% of Commuter returns are grade A (unused). Damaged-in-transit is
            ~4–5%. <Tag type="From discovery call" />
          </Note>
        </Panel>
      ) : (
        <>
          <Panel title="Reverse logistics" aside={<Tag />}>
            <div className="spec-register">
              <div>
                Units currently in reverse transit
                <strong className="block text-2xl mt-2">{blocked.length}</strong>
              </div>
              <div>
                Inventory value blocked
                <strong className="block text-2xl mt-2">
                  {inr(blocked.reduce((a, o) => a + o.revenue, 0))}
                </strong>
              </div>
              <div>
                Pickup and QC cost
                <strong className="block text-2xl mt-2">
                  {inr(returned.length * (assumptions.reverse + assumptions.qc))}
                </strong>
                <Tag type="Assumption" />
              </div>
            </div>
            <Note>
              Website stock-outs occurred while ~300 Commuter units sat in returns. Reverse transit:
              8–10 days. Pickup: ₹140–180 per order. <Tag type="From discovery call" />
            </Note>
          </Panel>
          <Note>
            Cost = returned orders × (reverse pickup + QC/repack). Seconds discount and
            not-resellable inventory loss are calculated separately in Methodology.
          </Note>
        </>
      )}
      {tab === "Reasons" && (
        <Note>
          More than half choose “Didn't like the product”. Ticket text contains laptop-fit, size and
          colour themes, but is not linked to the Unicommerce return today.{" "}
          <Tag type="From discovery call" />
        </Note>
      )}
      <Sheet
        open={!!drawer}
        onOpenChange={(o) => {
          if (!o) setDrawer("");
        }}
      >
        <SheetContent className="detail-sheet">
          <SheetTitle>{drawer}</SheetTitle>
          <SheetDescription className="mt-2">
            {filters.type} investigation · current filter selection
          </SheetDescription>
          <div className="mt-3">
            <Tag />
          </div>
          <div className="mini-metrics">
            <div>
              <small>Delivered units</small>
              <strong>{detailBase.filter((o) => o.type !== "RTO").length}</strong>
            </div>
            <div>
              <small>Returned units</small>
              <strong>{detailReturns.length}</strong>
            </div>
            <div>
              <small>Linked tickets</small>
              <strong>{detailReturns.filter((_, i) => i % 4 !== 0).length}</strong>
            </div>
          </div>
          <div className="detail-block">
            <h3>
              Colour breakdown <Tag />
            </h3>
            <DetailTable rows={detailBase} type={filters.type} />
            <Note>
              Black is highest in absolute units. Sage Green and Dusty Rose are reported as
              higher-rate concerns; the rates above are illustrative.{" "}
              <Tag type="From discovery call" />
            </Note>
          </div>
          <div className="detail-block">
            <h3>
              Structured reasons <Tag />
            </h3>
            {[...new Set(detailReturns.map((o) => o.theme))].map((t) => (
              <p key={t}>
                {t}
                <strong className="float-right text-foreground">
                  {detailReturns.filter((o) => o.theme === t).length}
                </strong>
              </p>
            ))}
          </div>
          <div className="detail-block">
            <h3>
              QC mix and channel split <Tag />
            </h3>
            {["A · Unused", "B · Repack", "C · Seconds"].map((q) => (
              <p key={q}>
                {q}: {detailReturns.filter((o) => o.qc === q).length}
              </p>
            ))}
            {["Website", "Myntra", "Amazon"].map((c) => (
              <p key={c}>
                {c}: {detailReturns.filter((o) => o.channel === c).length}
              </p>
            ))}
          </div>
          <Button
            className="mt-6"
            onClick={() =>
              navigate({
                to: "/campaigns",
                search: { campaign: "Agency carousel - Fits up to 16-inch laptops" },
              })
            }
          >
            Investigate carousel campaign
            <ArrowRight />
          </Button>
        </SheetContent>
      </Sheet>
    </>
  );
}
function DetailTable({ rows, type }: { rows: Order[]; type: string }) {
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Colour</th>
            <th>Units</th>
            <th>Rate</th>
          </tr>
        </thead>
        <tbody>
          {colours.slice(0, 3).map((c) => {
            const all = rows.filter((o) => o.colour === c);
            const units = all.filter((o) => o.type === type).length;
            return (
              <tr key={c}>
                <td>{c}</td>
                <td>{units}</td>
                <td>
                  {pct(
                    units,
                    type === "RTO"
                      ? all.filter((o) => o.payment === "COD").length
                      : all.filter((o) => o.type !== "RTO").length,
                  ).toFixed(1)}
                  %
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
function ReasonPanel({ title, rows }: { title: string; rows: { name: string; units: number }[] }) {
  return (
    <Panel title={title} aside={<Tag />}>
      <div className="chart-wrap" style={{ height: 300 }}>
        <ResponsiveContainer>
          <BarChart data={rows} layout="vertical" margin={{ left: 10, right: 20 }}>
            <CartesianGrid horizontal={false} stroke={chartColors.border} />
            <XAxis type="number" tick={{ fontSize: 10 }} />
            <YAxis type="category" dataKey="name" width={125} tick={{ fontSize: 9 }} />
            <Tooltip formatter={(v: number) => [`${v} units · Illustrative`, "Returns"]} />
            <Bar dataKey="units" fill={chartColors.primary} radius={[0, 3, 3, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Panel>
  );
}
