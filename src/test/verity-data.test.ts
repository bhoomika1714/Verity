import { describe, it, expect } from "vitest";
import {
  orders,
  summarise,
  defaultAssumptions,
  model,
  campaigns,
  roasStatus,
  initialActions,
  seededRandom,
  inr,
} from "@/features/verity/data";
describe("Verity evidence and cohort rules", () => {
  it("generates 1,800 stable orders", () => {
    expect(orders).toHaveLength(1800);
    const a = seededRandom(42),
      b = seededRandom(42);
    expect(Array.from({ length: 10 }, a)).toEqual(Array.from({ length: 10 }, b));
  });
  it("keeps website customer returns between 21 and 22 percent of delivered", () => {
    const s = summarise(orders.filter((o) => o.channel === "Website"));
    expect(s.rate).toBeGreaterThanOrEqual(21);
    expect(s.rate).toBeLessThanOrEqual(22);
    expect(s.returns).toBe(200);
    expect(s.rto).toBe(61);
  });
  it("keeps COD near 35 percent and RTO between 17 and 18 percent of COD", () => {
    const rows = orders.filter((o) => o.channel === "Website");
    expect(rows.filter((o) => o.payment === "COD").length / rows.length).toBeCloseTo(0.35, 2);
    expect(summarise(rows).rtoRate).toBeGreaterThanOrEqual(17);
    expect(summarise(rows).rtoRate).toBeLessThanOrEqual(18);
  });
  it("keeps Myntra customer returns near 31 percent", () =>
    expect(summarise(orders.filter((o) => o.channel === "Myntra")).rate).toBeCloseTo(31, 0));
  it("keeps Amazon customer returns between 13 and 14 percent", () => {
    const s = summarise(orders.filter((o) => o.channel === "Amazon"));
    expect(s.rate).toBeGreaterThanOrEqual(13);
    expect(s.rate).toBeLessThanOrEqual(14);
  });
  it("matches channel split 55/25/12/8", () => {
    expect(
      ["Website", "Amazon", "Myntra", "Corporate & pop-ups"].map(
        (c) => orders.filter((o) => o.channel === c).length / 18,
      ),
    ).toEqual([55, 25, 12, 8]);
  });
  it("keeps attributable website orders at 40 percent", () => {
    const w = orders.filter((o) => o.channel === "Website");
    expect(w.filter((o) => o.attributed).length / w.length).toBe(0.4);
    expect(orders.filter((o) => o.attributed).every((o) => o.channel === "Website")).toBe(true);
  });
  it("keeps grade A Commuter returns at 75–80 percent", () => {
    const r = orders.filter((o) => o.sku === "Commuter 28L" && o.type === "Customer-initiated");
    const share = r.filter((o) => o.qc === "A · Unused").length / r.length;
    expect(share).toBeGreaterThanOrEqual(0.75);
    expect(share).toBeLessThanOrEqual(0.8);
  });
  it("uses pickup midpoint 160, seconds discount 40 and not-new share 12", () => {
    expect(defaultAssumptions.reverse).toBe(160);
    expect(defaultAssumptions.seconds).toBe(40);
    expect(defaultAssumptions.notNew).toBe(12);
  });
  it("recalculates costs and margin when editable reverse pickup changes", () => {
    const a = model(defaultAssumptions),
      b = model({ ...defaultAssumptions, reverse: 180 });
    expect(b.returnCost - a.returnCost).toBe(summarise(orders).returns * 20);
    expect(b.margin).toBeLessThan(a.margin);
  });
  it("excludes RTO from revenue and keeps refund ROAS formula separate", () => {
    for (const c of campaigns) {
      expect(c.revenue).toBe(
        c.rows.filter((o) => o.type !== "RTO").reduce((a, o) => a + o.revenue, 0),
      );
      expect(c.adjusted).toBeCloseTo((c.revenue - c.refunds) / c.spend, 8);
      expect(c.adjusted).toBeLessThan(c.reported);
    }
  });
  it("scales above 3x only", () => {
    expect(roasStatus(3.01)).toBe("Scale");
    expect(roasStatus(3)).toBe("Monitor");
  });
  it("kills below 1.8x only with a week warning", () => {
    expect(roasStatus(1.79)).toBe("Kill after one week");
    expect(roasStatus(1.8)).toBe("Monitor");
  });
  it("seeds actions without achieved outcome values", () => {
    expect(initialActions).toHaveLength(7);
    expect(initialActions.every((a) => !("result" in a))).toBe(true);
  });
  it("formats Indian lakh and crore amounts", () => {
    expect(inr(380000000)).toBe("₹38.00 cr");
    expect(inr(2800000)).toBe("₹28.00 lakh");
  });
});
