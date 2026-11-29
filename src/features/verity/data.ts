export type ReturnType = "Customer-initiated" | "RTO" | "None";
export type Order = {
  id: string;
  customer: string;
  city: string;
  channel: string;
  sku: string;
  colour: string;
  payment: string;
  customerType: string;
  date: string;
  month: string;
  revenue: number;
  type: ReturnType;
  attributed: boolean;
  campaign: string;
  reason: string;
  theme: string;
  qc: string;
  transit: number;
  inTransit: boolean;
  code: string;
  utm: boolean;
  fbclid: boolean;
  survey: string;
  pincode: string;
};
export const products = [
  "Commuter 28L",
  "Voyager 40L",
  "School bag",
  "Commuter 30 legacy",
  "Laptop range",
  "Travel range",
];
export const colours = [
  "Black",
  "Sage Green",
  "Dusty Rose",
  "Navy (placeholder)",
  "Stone (placeholder)",
];
export const themes = [
  "Laptop does not fit",
  "Smaller than expected",
  "Looked bigger in video",
  "Colour differs",
  "Quality",
  "Damaged",
  "Wrong item",
  "Changed mind",
  "Duplicate colour order",
];
export const campaignNames = [
  "Riya - What's in my bag (UGC video)",
  "Agency carousel - Fits up to 16-inch laptops",
  "Ananya - Dusty Rose Goa sunset reel",
  "Static catalogue ad",
  "Voyager 40L creative",
  "Retargeting set",
  "School-bag WhatsApp broadcast",
];
export const months = ["May", "Jun", "Jul", "Aug", "Sep", "Oct"];
export function seededRandom(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
const random = seededRandom(42);
const pick = <T>(list: readonly T[]): T => {
  const value = list[Math.floor(random() * list.length)];
  if (value === undefined) throw new Error("Empty seed collection");
  return value;
};
const names = [
  "Aarav Mehta",
  "Priya Nair",
  "Rohan Kulkarni",
  "Ananya Iyer",
  "Imran Sheikh",
  "Sneha Patil",
  "Karthik Reddy",
  "Meera Joshi",
];
const cities = [
  "Bengaluru",
  "Hubballi",
  "Pune",
  "Kochi",
  "Chennai",
  "Hyderabad",
  "Mumbai",
  "Ahmedabad",
];
export const orders: Order[] = Array.from({ length: 1800 }, (_, i) => {
  const channel =
    i < 990 ? "Website" : i < 1440 ? "Amazon" : i < 1656 ? "Myntra" : "Corporate & pop-ups";
  const local =
    channel === "Website"
      ? i
      : channel === "Amazon"
        ? i - 990
        : channel === "Myntra"
          ? i - 1440
          : i - 1656;
  const payment = channel === "Website" && local < 347 ? "COD" : "Prepaid";
  const rto = channel === "Website" && local < 61;
  const returned =
    !rto &&
    (channel === "Website"
      ? local >= 61 && local < 261
      : channel === "Amazon"
        ? local < 61
        : channel === "Myntra"
          ? local < 67
          : local < 5);
  const sku = returned
    ? pick([
        "Commuter 28L",
        "Commuter 28L",
        "Commuter 28L",
        "Voyager 40L",
        "Laptop range",
        "Commuter 30 legacy",
      ])
    : pick([...products, "Commuter 28L", "Commuter 28L", "Commuter 28L"]);
  const colour = returned
    ? pick(["Black", "Black", "Black", "Sage Green", "Sage Green", "Dusty Rose", "Dusty Rose"])
    : pick(["Black", "Black", "Black", "Black", ...colours]);
  const theme = pick(themes);
  const monthIndex = Math.floor(random() * 6);
  const month = months[monthIndex] ?? "May";
  const qc = returned
    ? local % 25 < 3
      ? "C · Seconds"
      : local % 25 < 5
        ? "B · Repack"
        : "A · Unused"
    : "—";
  return {
    id: `BL-${10400 + i}`,
    customer: pick(names),
    city: pick(cities),
    channel,
    sku,
    colour,
    payment,
    customerType: random() < 0.72 ? "First-time" : "Repeat",
    date: `2026-${String(monthIndex + 5).padStart(2, "0")}-${String(1 + Math.floor(random() * 28)).padStart(2, "0")}`,
    month,
    revenue: sku === "School bag" ? 1499 : sku === "Voyager 40L" ? 4499 : 3299,
    type: rto ? "RTO" : returned ? "Customer-initiated" : "None",
    attributed: channel === "Website" && local % 5 < 2,
    campaign: pick(campaignNames),
    reason:
      local % 10 < 6
        ? "Didn't like the product"
        : theme === "Damaged"
          ? "Received damaged"
          : theme === "Wrong item"
            ? "Wrong item received"
            : "Size issue",
    theme,
    qc,
    transit: 8 + Math.floor(random() * 3),
    inTransit: returned && month === "Oct" && random() < 0.45,
    code: pick(["RIYA15", "ANANYA15", "SALE20", "—"]),
    utm: local % 5 < 2,
    fbclid: local % 5 === 0,
    survey:
      random() < 0.6
        ? pick([
            "Instagram",
            "Facebook",
            "Google",
            "YouTube",
            "Friend or family",
            "Influencer",
            "Other",
          ])
        : "No response",
    pincode: pick(["Metro", "Tier 2", "Tier 3"]),
  };
});
export const pct = (n: number, d: number) => (d ? (n / d) * 100 : 0);
export const inr = (n: number) =>
  Math.abs(n) >= 1e7
    ? `₹${(n / 1e7).toFixed(2)} cr`
    : Math.abs(n) >= 1e5
      ? `₹${(n / 1e5).toFixed(2)} lakh`
      : `₹${Math.round(n).toLocaleString("en-IN")}`;
export const summarise = (rows: Order[]) => {
  const returns = rows.filter((o) => o.type === "Customer-initiated");
  const rto = rows.filter((o) => o.type === "RTO");
  return {
    count: rows.length,
    returns: returns.length,
    rto: rto.length,
    rate: pct(returns.length, rows.length - rto.length),
    rtoRate: pct(rto.length, rows.filter((o) => o.payment === "COD").length),
    revenue: rows.filter((o) => o.type !== "RTO").reduce((a, o) => a + o.revenue, 0),
    refunds: returns.reduce((a, o) => a + o.revenue, 0),
  };
};
export const defaultAssumptions = {
  cogs: 42,
  outbound: 95,
  reverse: 160,
  qc: 45,
  packaging: 35,
  seconds: 40,
  notNew: 12,
};
export type Assumptions = typeof defaultAssumptions;
export function model(a: Assumptions, rows: Order[] = orders) {
  const s = summarise(rows);
  const returnCost =
    s.returns * (a.reverse + a.qc) + (((s.refunds * a.notNew) / 100) * a.seconds) / 100;
  const net = s.revenue - s.refunds;
  const marketing = net * 0.25;
  const margin = pct(
    net * (1 - a.cogs / 100) - s.count * (a.outbound + a.packaging) - returnCost - marketing,
    net,
  );
  return { returnCost, margin };
}
export function roasStatus(value: number) {
  return value > 3 ? "Scale" : value < 1.8 ? "Kill after one week" : "Monitor";
}
export const campaigns = campaignNames.map((name, i) => {
  const rows = orders.filter((o) => o.attributed && o.campaign === name);
  const s = summarise(rows);
  const reported = [5, 4.6, 3.8, 3.2, 2.8, 2.1, 3.4][i] ?? 3;
  const spend = s.revenue / (reported * 0.74);
  const adjusted = spend ? (s.revenue - s.refunds) / spend : 0;
  return {
    name,
    group: i < 3 ? `Advantage+ · ${i + 1}` : i === 5 ? "Retargeting" : "Catalogue",
    rows,
    ...s,
    reported,
    spend,
    adjusted,
  };
});
export type Action = {
  id: string;
  title: string;
  owner: string;
  priority: string;
  evidence: string;
  due: string;
  created: string;
  metric: string;
  baseline: string;
  target: string;
  status: "Open" | "In progress" | "Done";
};
export const initialActions: Action[] = [
  "Fix 16-inch overlay",
  "Update Myntra listing and raise category ticket",
  "Add size-comparison image and compatibility checker",
  "Replace dropdown reasons and link order ID",
  "Add Product verification gate",
  "Return-adjusted ROAS and refund event test",
  "Holdout test on free prepaid returns",
].map((title, i) => ({
  id: `ACT-${i + 1}`,
  title,
  owner: ["Growth", "Catalogue", "Product", "CX", "Product", "Growth", "Growth"][i] ?? "Product",
  priority: i < 2 ? "High" : "Medium",
  evidence: i === 0 ? "Carousel: 16-inch claim vs approved 15.6-inch spec" : "Discovery call",
  due: "2026-12-15",
  created: "2026-11-28",
  metric: i === 0 ? "Website customer-initiated returns" : "To be measured",
  baseline: i === 0 ? "~21–22% · From discovery call" : "To be measured",
  target: i === 0 ? "Below 12% · From discovery call" : "To be measured",
  status: i === 2 ? "In progress" : "Open",
}));
export const tickets = orders
  .filter((o) => o.type === "Customer-initiated")
  .slice(0, 90)
  .map((o, i) => ({
    ...o,
    ticketId: `FD-${2100 + i}`,
    linked: i % 4 !== 0,
    confidence: 60 + ((i * 7) % 39),
    text:
      [
        "Mera 16 inch MacBook fit nahi ho raha",
        "The bag is smaller than I expected.",
        "Video mein bada dikh raha tha",
        "Colour photo se alag hai",
        "The stitching is not what I expected.",
        "The parcel arrived damaged.",
        "Received the wrong item.",
        "I changed my mind after delivery.",
        "Ordered the same bag in two colours during the sale.",
      ][themes.indexOf(o.theme)] ?? "Please arrange a return.",
  }));
