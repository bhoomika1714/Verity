import { useState } from "react";
import { Search, Check, RotateCcw } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { Button } from "@/components/ui/button";
import { PageTitle, Panel, Tag, Note, Select, Empty, chartColors } from "./common";
import { tickets, themes, pct } from "./data";
import { useVerity } from "./state";
export function Feedback() {
  const [search, setSearch] = useState("");
  const [theme, setTheme] = useState("All themes");
  const [queue, setQueue] = useState("All tickets");
  const [limit, setLimit] = useState(12);
  const { reviews, review } = useVerity();
  const [suggested, setSuggested] = useState<Record<string, string>>({});
  const rows = tickets.filter(
    (t) =>
      (t.text + " " + t.customer + " " + t.id).toLowerCase().includes(search.toLowerCase()) &&
      (theme === "All themes" || (reviews[t.ticketId] ?? t.theme) === theme) &&
      (queue === "All tickets" ||
        (queue === "Needs review" && t.confidence < 75 && !reviews[t.ticketId]) ||
        (queue === "Reviewed" && !!reviews[t.ticketId])),
  );
  const chart = themes.map((name) => ({
    name,
    units: tickets.filter((t) => (reviews[t.ticketId] ?? t.theme) === name).length,
  }));
  const reviewed = tickets.filter((t) => reviews[t.ticketId]);
  const accepted = reviewed.filter((t) => reviews[t.ticketId] === t.theme);
  return (
    <>
      <PageTitle
        title="Customer feedback"
        subtitle="What the dropdown misses, in the customer’s own words."
      >
        <Tag />
      </PageTitle>
      <div className="mini-metrics">
        <div>
          <small>
            Ticket-to-order linkage <Tag />
          </small>
          <strong>{pct(tickets.filter((t) => t.linked).length, tickets.length).toFixed(1)}%</strong>
        </div>
        <div>
          <small>
            Reviewed tickets <Tag />
          </small>
          <strong>{reviewed.length}</strong>
        </div>
        <div>
          <small>
            Reviewer accept rate <Tag />
          </small>
          <strong>
            {reviewed.length
              ? `${pct(accepted.length, reviewed.length).toFixed(1)}%`
              : "Not evaluated"}
          </strong>
        </div>
      </div>
      <Panel
        title="Ticket-derived themes"
        subtitle="Click a theme to filter tickets · AI-suggested, needs human review"
        aside={<Tag />}
      >
        <div className="chart-wrap" style={{ height: 280 }}>
          <ResponsiveContainer>
            <BarChart data={chart} layout="vertical" margin={{ left: 25, right: 25 }}>
              <CartesianGrid horizontal={false} stroke={chartColors.border} />
              <XAxis type="number" tick={{ fontSize: 10 }} />
              <YAxis type="category" dataKey="name" width={145} tick={{ fontSize: 10 }} />
              <Tooltip formatter={(v: number) => `${v} tickets · Illustrative`} />
              <Bar
                dataKey="units"
                fill={chartColors.primary}
                cursor="pointer"
                onClick={(d) => {
                  if (typeof d["name"] === "string") setTheme(d["name"]);
                }}
                radius={[0, 3, 3, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Panel>
      <Note>
        “Didn't like the product” hides laptop-fit, size, video and colour expectations. Same bag in
        two colours during sales is an illustrative pattern, not a verified driver. Low-confidence
        suggestions go to human review; never auto-act.
      </Note>
      <div className="filters">
        <label className="search-field">
          <Search size={14} />
          <input
            aria-label="Search tickets"
            placeholder="Search ticket text, customer or order…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        <Select
          label="Theme"
          value={theme}
          onChange={setTheme}
          options={["All themes", ...themes]}
        />
        <Select
          label="Queue"
          value={queue}
          onChange={setQueue}
          options={["All tickets", "Needs review", "Reviewed"]}
        />
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setSearch("");
            setTheme("All themes");
            setQueue("All tickets");
            setLimit(12);
          }}
        >
          <RotateCcw />
          Reset filters
        </Button>
      </div>
      <Panel
        title="Support tickets"
        subtitle={`${rows.length} matching synthetic tickets`}
        aside={<Tag />}
      >
        {!rows.length ? (
          <Empty />
        ) : (
          <div className="ticket-list">
            {rows.slice(0, limit).map((t) => (
              <article className="ticket" key={t.ticketId}>
                <div className="ticket-head">
                  <strong className="text-xs">
                    {t.customer}{" "}
                    <span className="text-muted-foreground font-normal">· {t.city}</span>
                  </strong>
                  <span
                    className={`status ${t.confidence < 75 && !reviews[t.ticketId] ? "warn" : "neutral"}`}
                  >
                    {reviews[t.ticketId]
                      ? "Reviewed"
                      : t.confidence < 75
                        ? "Needs review"
                        : "AI-suggested, needs human review"}
                  </span>
                </div>
                <p>“{t.text}”</p>
                <div className="ticket-meta">
                  <span>
                    {t.ticketId} <Tag />
                  </span>
                  <span>{t.linked ? t.id : "No order ID"}</span>
                  <span>
                    Confidence: {t.confidence}% <Tag />
                  </span>
                  <span>
                    {t.sku} · {t.colour}
                  </span>
                </div>
                <div className="ticket-meta">
                  <span>Dropdown: {t.linked ? t.reason : "Unlinked"}</span>
                  <span>Structured: {reviews[t.ticketId] ?? t.theme}</span>
                  <span>QC: {t.linked ? t.qc : "Unknown"}</span>
                </div>
                <div className="ticket-review">
                  <select
                    aria-label={`Theme for ${t.ticketId}`}
                    value={suggested[t.ticketId] ?? reviews[t.ticketId] ?? t.theme}
                    onChange={(e) => setSuggested((p) => ({ ...p, [t.ticketId]: e.target.value }))}
                  >
                    {themes.map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => review(t.ticketId, suggested[t.ticketId] ?? t.theme)}
                  >
                    <Check />
                    {suggested[t.ticketId] && suggested[t.ticketId] !== t.theme
                      ? "Save re-label"
                      : "Accept theme"}
                  </Button>
                  {reviews[t.ticketId] && <span className="teal-text text-xs">Human-reviewed</span>}
                </div>
              </article>
            ))}
          </div>
        )}
        {rows.length > limit && (
          <Button variant="ghost" className="m-4" onClick={() => setLimit((l) => l + 12)}>
            Load more tickets
          </Button>
        )}
      </Panel>
    </>
  );
}
