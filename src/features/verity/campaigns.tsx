import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, Search, AlertTriangle } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { PageTitle, Panel, Tag, Note, Empty, chartColors } from "./common";
import { campaigns, inr, roasStatus, colours, pct } from "./data";
export function Campaigns({ initialCampaign = "" }: { initialCampaign?: string }) {
  const [search, setSearch] = useState("");
  const [detail, setDetail] = useState(initialCampaign);
  const navigate = useNavigate();
  const rows = campaigns.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));
  const c = campaigns.find((c) => c.name === detail);
  return (
    <>
      <PageTitle
        title="Campaign performance"
        subtitle="Purchase ROAS tells one story. Returned orders tell the rest."
      >
        <Tag />
      </PageTitle>
      <div className="coverage">
        <strong>
          ~40% <Tag type="From discovery call" />
        </strong>
        <div className="coverage-main">
          <h3>Attribution coverage</h3>
          <div
            className="progress-track"
            title="Only ~40% of Shopify orders have a reliable source. Last-click links are incomplete. WhatsApp COD has no UTM; survey response ~60%; Instagram and Influencer overlap. Meta has no Breltz order IDs."
            tabIndex={0}
          >
            <div className="progress-fill" />
          </div>
        </div>
        <p>
          Attributed orders only. Unmatched orders stay unattributed; no campaign is assigned by
          guesswork.
        </p>
      </div>
      <Note>
        Return-adjusted ROAS = (attributed revenue − refunded revenue) / attributed spend. RTO is
        excluded from revenue already; reverse cost is a separate cost line. <Tag />
      </Note>
      <div className="filters">
        <label className="search-field">
          <Search size={14} />
          <input
            aria-label="Search campaigns"
            placeholder="Search campaigns…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        <Button variant="ghost" size="sm" onClick={() => setSearch("")}>
          Reset filters
        </Button>
        <span className="text-xs text-muted-foreground">Attributed orders only</span>
      </div>
      <Panel
        title="Campaign comparison"
        subtitle="All campaign and creative metrics are illustrative"
        aside={<Tag />}
      >
        {rows.length ? (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Campaign / creative</th>
                  <th>Spend</th>
                  <th>Reported ROAS</th>
                  <th>Attributed orders</th>
                  <th>Customer returns</th>
                  <th>Return rate</th>
                  <th>Adjusted ROAS</th>
                  <th>Gap</th>
                  <th>Rule check</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((c) => (
                  <tr key={c.name}>
                    <td>
                      <Button
                        className="p-0 h-auto max-w-64 whitespace-normal text-left justify-start"
                        variant="link"
                        onClick={() => setDetail(c.name)}
                      >
                        {c.name}
                      </Button>
                      <div className="cell-sub">{c.group}</div>
                    </td>
                    <td>{inr(c.spend)}</td>
                    <td>{c.reported.toFixed(2)}x</td>
                    <td>{c.count}</td>
                    <td>{c.returns}</td>
                    <td>{c.rate.toFixed(1)}%</td>
                    <td className="font-semibold">{c.adjusted.toFixed(2)}x</td>
                    <td className="warning-text">−{(c.reported - c.adjusted).toFixed(2)}x</td>
                    <td>
                      <div className="cell-sub">Reported: {roasStatus(c.reported)}</div>
                      <div className="mt-1">
                        <span
                          className={`status ${roasStatus(c.reported) !== roasStatus(c.adjusted) ? "warn" : "neutral"}`}
                        >
                          {roasStatus(c.reported) !== roasStatus(c.adjusted) && (
                            <AlertTriangle size={11} className="mr-1" />
                          )}
                          Adjusted: {roasStatus(c.adjusted)}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty />
        )}
        <Note>
          Reported rules: scale above 3x; kill below 1.8x for a week. A synthetic snapshot does not
          establish a week below threshold. Do not cut growth based on incomplete attribution.{" "}
          <Tag type="From discovery call" />
        </Note>
      </Panel>
      <Panel title="Reported versus return-adjusted ROAS" aside={<Tag />}>
        <div className="chart-wrap">
          <ResponsiveContainer>
            <BarChart
              data={rows.map((c) => ({
                name: c.name.split(" ")[0],
                reported: c.reported,
                adjusted: c.adjusted,
              }))}
              margin={{ left: -20, right: 15 }}
            >
              <CartesianGrid vertical={false} stroke={chartColors.border} />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis
                tickFormatter={(v) => `${v}x`}
                tick={{ fontSize: 10 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip formatter={(v: number) => `${v.toFixed(2)}x · Illustrative`} />
              <Bar
                dataKey="reported"
                name="Reported ROAS"
                fill={chartColors.blue}
                radius={[3, 3, 0, 0]}
              />
              <Bar
                dataKey="adjusted"
                name="Return-adjusted ROAS"
                fill={chartColors.primary}
                radius={[3, 3, 0, 0]}
              />
              <Legend wrapperStyle={{ fontSize: 10 }} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Panel>
      <Sheet
        open={!!c}
        onOpenChange={(v) => {
          if (!v) setDetail("");
        }}
      >
        <SheetContent className="detail-sheet">
          <SheetTitle>{c?.name}</SheetTitle>
          <SheetDescription className="mt-2">
            Attributed orders only · synthetic campaign drill-down
          </SheetDescription>
          {c && (
            <>
              <div className="mini-metrics">
                <div>
                  <small>
                    Reported ROAS <Tag />
                  </small>
                  <strong>{c.reported.toFixed(2)}x</strong>
                </div>
                <div>
                  <small>
                    Return-adjusted <Tag />
                  </small>
                  <strong>{c.adjusted.toFixed(2)}x</strong>
                </div>
                <div>
                  <small>
                    Customer return rate <Tag />
                  </small>
                  <strong>{c.rate.toFixed(1)}%</strong>
                </div>
              </div>
              <div className="detail-block">
                <h3>
                  Creative comparison <Tag />
                </h3>
                <div className="chart-wrap">
                  <ResponsiveContainer>
                    <BarChart data={[{ name: "ROAS", reported: c.reported, adjusted: c.adjusted }]}>
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip formatter={(v: number) => `${v.toFixed(2)}x · Illustrative`} />
                      <Bar dataKey="reported" fill={chartColors.blue} />
                      <Bar dataKey="adjusted" fill={chartColors.primary} />
                      <Legend />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="detail-block">
                <h3>
                  Return rate by colour <Tag />
                </h3>
                <table>
                  <thead>
                    <tr>
                      <th>Colour</th>
                      <th>Returned units</th>
                      <th>Rate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {colours.slice(0, 3).map((col) => {
                      const r = c.rows.filter((o) => o.colour === col);
                      const returned = r.filter((o) => o.type === "Customer-initiated").length;
                      return (
                        <tr key={col}>
                          <td>{col}</td>
                          <td>{returned}</td>
                          <td>
                            {pct(returned, r.filter((o) => o.type !== "RTO").length).toFixed(1)}%
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="detail-block">
                <h3>Claim check</h3>
                <span className="status danger">
                  {c.name.includes("carousel") ? "Mismatch" : "Needs review"}
                </span>
                <p className="mt-3">
                  Carousel: “Fits up to 16-inch laptops” versus approved 15.6-inch spec.{" "}
                  <Tag type="From discovery call" />
                </p>
                <p>Product approval is required before changing live copy.</p>
                <Button
                  className="mt-4"
                  onClick={() => navigate({ to: "/claims", search: { focus: "carousel" } })}
                >
                  Review claim check
                  <ArrowRight />
                </Button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}
