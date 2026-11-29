import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Info,
  CalendarDays,
  AlertTriangle,
  ShieldCheck,
  Radio,
  SlidersHorizontal,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { Button } from "@/components/ui/button";
import { PageTitle, Panel, Note, Tag, chartColors } from "./common";
import { orders, months, summarise, inr, model, campaigns } from "./data";
import { useVerity } from "./state";
export function Overview() {
  const [trend, setTrend] = useState("Customer-initiated");
  const [range, setRange] = useState("May – Oct 2026");
  const navigate = useNavigate();
  const { assumptions } = useVerity();
  const selected =
    range === "May – Oct 2026"
      ? orders
      : orders.filter((o) => ["Aug", "Sep", "Oct"].includes(o.month));
  const s = summarise(selected);
  const website = summarise(selected.filter((o) => o.channel === "Website"));
  const calculation = model(assumptions, selected);
  const monthly = months
    .filter((m) => range === "May – Oct 2026" || ["Aug", "Sep", "Oct"].includes(m))
    .map((month) => {
      const rows = selected.filter((o) => o.month === month && o.channel === "Website");
      const sum = summarise(rows);
      return { month, customer: sum.rate, rto: sum.rtoRate };
    });
  const scopedCampaigns = campaigns.map((c) => {
    const rows = c.rows.filter(
      (o) => range === "May – Oct 2026" || ["Aug", "Sep", "Oct"].includes(o.month),
    );
    const sum = summarise(rows);
    return { ...sum, spend: c.spend * (c.count ? rows.length / c.count : 0) };
  });
  const totalSpend = scopedCampaigns.reduce((a, c) => a + c.spend, 0);
  const adjusted = totalSpend
    ? scopedCampaigns.reduce((a, c) => a + c.revenue - c.refunds, 0) / totalSpend
    : 0;
  return (
    <>
      <PageTitle
        title="Overview"
        subtitle="A clearer view of returns, revenue and the gaps in between."
      >
        <label className="flex items-center gap-2">
          <CalendarDays size={14} className="text-muted-foreground" />
          <select
            aria-label="Overview date range"
            value={range}
            onChange={(e) => setRange(e.target.value)}
          >
            <option>May – Oct 2026</option>
            <option>Aug – Oct 2026</option>
          </select>
        </label>
        <Button
          variant="outline"
          size="icon"
          title="Edit assumptions"
          aria-label="Edit assumptions"
          onClick={() => navigate({ to: "/methodology" })}
        >
          <SlidersHorizontal />
        </Button>
      </PageTitle>
      <div className="kpi-grid">
        <Kpi label="Orders" value={s.count.toLocaleString("en-IN")} foot="Across all channels" />
        <Kpi
          label="Website customer returns"
          value={`${website.rate.toFixed(1)}%`}
          foot="Target: below 12%"
          callFoot
          warning
        />
        <Kpi
          label="RTO · COD orders only"
          value={`${website.rtoRate.toFixed(1)}%`}
          foot="Separate from customer returns"
        />
        <Kpi
          label="Return cost"
          value={inr(calculation.returnCost)}
          foot="Illustrative model · edit assumptions"
        />
        <div className="kpi">
          <div className="kpi-label">
            Contribution margin
            <Info size={13} />
          </div>
          <div className="kpi-value">
            {calculation.margin.toFixed(1)}% <small>Illustrative model</small>
          </div>
          <div className="report-reference">
            Reported by Breltz: ~9% (down from ~22%){" "}
            <Tag type="From discovery call" note="[01:39] Down from ~22% two years ago." />
          </div>
          <div className="kpi-bottom">
            <Tag />
            <span>
              Target ≥18% <Tag type="From discovery call" />
            </span>
          </div>
        </div>
        <div className="kpi">
          <div className="kpi-label">
            Return-adjusted ROAS
            <Info size={13} />
          </div>
          <div className="kpi-value">
            {adjusted.toFixed(2)}x{" "}
            <small>
              vs 3.2x reported <Tag type="From discovery call" />
            </small>
          </div>
          <div className="kpi-bottom">
            <Tag />
            <span>
              Attributed orders only · ~40% coverage <Tag type="From discovery call" />
            </span>
          </div>
        </div>
      </div>
      <Note>
        The 30% blended figure Breltz uses includes RTO. Verity reports the two separately.{" "}
        <Tag type="From discovery call" />
      </Note>
      <div className="chart-grid">
        <Panel
          title="Website return trends"
          subtitle="Order-date cohorts · synthetic monthly rates"
          aside={
            <div className="chart-switch">
              {["Customer-initiated", "RTO"].map((t) => (
                <Button
                  key={t}
                  variant="ghost"
                  className={trend === t ? "selected" : ""}
                  onClick={() => setTrend(t)}
                >
                  {t}
                </Button>
              ))}
            </div>
          }
        >
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthly} margin={{ top: 12, right: 14, left: -20, bottom: 4 }}>
                <CartesianGrid stroke={chartColors.border} vertical={false} strokeDasharray="3 4" />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 10, fill: chartColors.muted }}
                  dy={10}
                />
                <YAxis
                  domain={[0, 35]}
                  tickFormatter={(v) => `${v}%`}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: chartColors.muted }}
                />
                <Tooltip
                  formatter={(v: number) => [
                    `${v.toFixed(1)}% · Illustrative`,
                    trend === "RTO" ? "RTO / COD shipped" : "Customer-initiated / delivered",
                  ]}
                />
                {trend !== "RTO" && (
                  <ReferenceLine y={12} stroke={chartColors.muted} strokeDasharray="5 5" />
                )}
                <Line
                  isAnimationActive={false}
                  type="monotone"
                  dataKey={trend === "RTO" ? "rto" : "customer"}
                  stroke={trend === "RTO" ? chartColors.blue : chartColors.primary}
                  strokeWidth={2.5}
                  dot={{ r: 3, strokeWidth: 2, fill: "var(--card)" }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-legend">
            <span>
              <i className={`legend-dot ${trend === "RTO" ? "blue" : ""}`} />
              {trend} <Tag />
            </span>
            {trend !== "RTO" && (
              <span>
                <i className="legend-dot target" />
                12% target <Tag type="From discovery call" />
              </span>
            )}
          </div>
        </Panel>
        <Panel
          title="Customer returns by channel"
          subtitle="Reported reference · not modelled estimates"
          aside={<Tag type="From discovery call" />}
        >
          <div className="channel-bars">
            {[
              { name: "Website", rate: "21–22%", width: 61 },
              { name: "Myntra", rate: "31%", width: 88 },
              { name: "Amazon", rate: "13–14%", width: 39 },
            ].map((c) => (
              <div className="channel-row" key={c.name}>
                <div className="channel-label">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="channel-button"
                    onClick={() =>
                      navigate({
                        to: "/returns",
                        search: { channel: c.name, sku: "", detail: false },
                      })
                    }
                  >
                    {c.name}
                  </Button>
                  <strong>{c.rate}</strong>
                </div>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${c.width}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="channel-footer">
            <span>Customer-initiated returns only</span>
            <Button
              variant="link"
              size="sm"
              onClick={() =>
                navigate({ to: "/returns", search: { channel: "Website", sku: "", detail: false } })
              }
            >
              Explore returns <ArrowUpRight size={13} />
            </Button>
          </div>
          <Note>RTO is excluded from these channel rates.</Note>
        </Panel>
      </div>
      <div className="section-title">
        <h2>Signals worth investigating</h2>
        <span className="text-xs text-muted-foreground">Evidence before action</span>
      </div>
      <div className="alert-grid">
        <Alert
          icon={<AlertTriangle size={14} />}
          label="Claim mismatch"
          title="Commuter 28L ad copy says 16-inch; approved spec is 15.6-inch"
          description="A laptop-fit expectation gap across the purchase journey."
          action="Investigate returns"
          onClick={() =>
            navigate({
              to: "/returns",
              search: { sku: "Commuter 28L", channel: "Website", detail: true },
            })
          }
        />
        <Alert
          icon={<ShieldCheck size={14} />}
          label="Listing inconsistency"
          title="Myntra Commuter listing shows legacy sleeve photos and a 30L title"
          description="The listing still reflects the previous product version."
          action="Review listing"
          onClick={() => navigate({ to: "/claims", search: { focus: "Myntra" } })}
        />
        <Alert
          icon={<Radio size={14} />}
          label="Measurement gap"
          title="Meta reports purchases only: returns invisible to ROAS"
          description="Refunds are not sent back. Reported ROAS misses the return journey."
          action="Explore campaigns"
          onClick={() =>
            navigate({
              to: "/campaigns",
              search: { campaign: "Agency carousel - Fits up to 16-inch laptops" },
            })
          }
        />
      </div>
      <Note>
        Free returns and the +18% conversion lift are confounded with Diwali; recommended test:
        holdout or cohort comparison. <Tag type="From discovery call" /> No improvement has been
        measured.
      </Note>
    </>
  );
}
function Kpi({
  label,
  value,
  foot,
  warning = false,
  callFoot = false,
}: {
  label: string;
  value: string;
  foot: string;
  warning?: boolean;
  callFoot?: boolean;
}) {
  return (
    <div className="kpi">
      <div className="kpi-label">
        {label}
        <Info size={13} />
      </div>
      <div className={`kpi-value ${warning ? "warning-text" : ""}`}>{value}</div>
      <div className="kpi-bottom">
        <Tag />
        <span>
          {foot} {callFoot && <Tag type="From discovery call" />}
        </span>
      </div>
    </div>
  );
}
function Alert({
  icon,
  label,
  title,
  description,
  action,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  title: string;
  description: string;
  action: string;
  onClick: () => void;
}) {
  return (
    <div className="alert-card">
      <div className="alert-top">
        {icon}
        {label}
      </div>
      <h3>
        {title} <Tag type="From discovery call" />
      </h3>
      <p>{description}</p>
      <Button variant="link" size="sm" onClick={onClick}>
        {action}
        <ArrowUpRight size={13} />
      </Button>
    </div>
  );
}
