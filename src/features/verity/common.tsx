import type { ReactNode } from "react";
import { Info, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
export function Tag({
  type = "Illustrative",
  note,
}: {
  type?: "Illustrative" | "From discovery call" | "Assumption";
  note?: string | undefined;
}) {
  return (
    <span
      tabIndex={0}
      className={`data-tag ${type === "From discovery call" ? "tag-call" : type === "Assumption" ? "tag-assumption" : ""}`}
      title={
        note ??
        (type === "Illustrative"
          ? "Generated synthetic demo value. Not a Breltz finding."
          : type === "Assumption"
            ? "Editable modelling input, not a measured value."
            : "Stated by Breltz in discovery call. Timestamp was not supplied in the brief.")
      }
    >
      <span className="tag-dot" />
      {type}
    </span>
  );
}
export function PageTitle({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      <div className="heading-controls">{children}</div>
    </div>
  );
}
export function Panel({
  title,
  subtitle,
  children,
  aside,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {aside}
      </div>
      {children}
    </section>
  );
}
export function Note({ children }: { children: ReactNode }) {
  return (
    <div className="note">
      <Info size={15} />
      <span>{children}</span>
    </div>
  );
}
export function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <label className="select-field">
      <span>{label}</span>
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>
    </label>
  );
}
export function Tabs({
  values,
  value,
  onChange,
}: {
  values: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="view-tabs" role="tablist">
      {values.map((v) => (
        <Button
          key={v}
          variant="ghost"
          role="tab"
          aria-selected={value === v}
          className={value === v ? "active-tab" : ""}
          onClick={() => onChange(v)}
        >
          {v}
        </Button>
      ))}
    </div>
  );
}
export function Empty() {
  return (
    <div className="empty-state">
      No matching records.<p>Try another selection or reset your filters.</p>
    </div>
  );
}
export function TextLink({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <Button variant="link" size="sm" onClick={onClick}>
      {children}
      <ArrowUpRight size={14} />
    </Button>
  );
}
export const chartColors = {
  primary: "var(--primary)",
  blue: "var(--chart-2)",
  amber: "var(--chart-3)",
  muted: "var(--muted-foreground)",
  border: "var(--border)",
};
