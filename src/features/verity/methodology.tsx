import { ArrowRight, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageTitle, Panel, Tag, Note } from "./common";
import { useVerity } from "./state";
import { defaultAssumptions, model, inr, type Assumptions } from "./data";
const assumptionFields: {
  key: keyof Assumptions;
  label: string;
  unit: string;
  source: boolean;
  max: number;
}[] = [
  { key: "cogs", label: "COGS", unit: "%", source: false, max: 100 },
  { key: "outbound", label: "Outbound freight", unit: "₹ / order", source: false, max: 2000 },
  { key: "reverse", label: "Reverse pickup", unit: "₹ / return", source: true, max: 2000 },
  { key: "qc", label: "QC and repack", unit: "₹ / return", source: false, max: 2000 },
  { key: "packaging", label: "Packaging", unit: "₹ / order", source: false, max: 2000 },
  { key: "seconds", label: "Seconds discount", unit: "%", source: true, max: 100 },
  { key: "notNew", label: "Not-resellable share", unit: "%", source: true, max: 100 },
];
export function Methodology() {
  const { assumptions, setAssumptions } = useVerity();
  const result = model(assumptions);
  return (
    <>
      <PageTitle
        title="Methodology"
        subtitle="A transparent model, explicit joins and honest limits."
      >
        <Tag />
      </PageTitle>
      <Panel
        title="Entity map"
        subtitle="Shopify order ID is the spine. Unmatched records remain unmatched."
      >
        <div className="entity-diagram">
          {[
            "Customers",
            "Orders",
            "Order items",
            "Products / SKUs",
            "Campaigns",
            "Creatives",
            "Touchpoints",
            "Returns",
            "Return reasons",
            "QC inspections",
            "Support tickets",
            "Prevention actions",
          ].map((e, i) => (
            <div className="contents" key={e}>
              <div className={`entity ${e === "Orders" ? "spine" : ""}`}>{e}</div>
              {i < 11 && <ArrowRight size={13} className="text-muted-foreground" />}
            </div>
          ))}
        </div>
      </Panel>
      <div className="method-grid">
        <Panel title="Join keys and data sources">
          <div className="body-copy">
            <h3>Orders → fulfilment → returns</h3>
            <p>
              Shopify order ID joins Unicommerce return ID and AWB. The weekly returns sheet has
              order ID but no channel; channel must be joined from Shopify, not inferred from SKU.
            </p>
            <h3>Tickets → orders</h3>
            <p>
              Freshdesk via order ID; otherwise hashed email or phone with appropriate consent and
              confidence. Missing matches are explicitly unlinked. Phone notes are in a Google
              Sheet.
            </p>
            <h3>Orders → marketing</h3>
            <p>
              UTM, fbclid and CAPI event ID where available. Meta has no Breltz order IDs for return
              joins. Never force unmatched orders into a campaign.
            </p>
            <h3>Marketplace reporting</h3>
            <p>
              Amazon Seller Central reports; Myntra monthly reasons arrive after month close.
              Different return windows need alignment.
            </p>
          </div>
        </Panel>
        <Panel title="Definitions and attribution limits">
          <div className="body-copy">
            <h3>Customer-initiated return rate</h3>
            <p>
              Returned units / delivered units by order-date cohort. Confirm denominator and return
              window with Breltz. Demo orders have one unit each.
            </p>
            <h3>RTO rate</h3>
            <p>RTO orders / shipped COD orders. Never blended with customer-initiated returns.</p>
            <h3>
              Attribution coverage <Tag type="From discovery call" />
            </h3>
            <p>
              ~40% of Shopify orders have a reliable source. WhatsApp-assisted COD has no UTM.
              Post-purchase survey has ~60% response; Instagram and Influencer overlap. Last-click
              does not establish causation.
            </p>
            <h3>
              Reported margin reference <Tag type="From discovery call" note="[01:39]" />
            </h3>
            <p>
              Reported by Breltz: ~9%, down from ~22% two years ago [01:39]. Target ≥18%, without
              cutting growth. Not a Verity-measured margin.
            </p>
          </div>
        </Panel>
      </div>
      <Panel
        title="Editable assumptions"
        subtitle="Illustrative calculation, not a measured value"
        aside={
          <Button variant="ghost" size="sm" onClick={() => setAssumptions(defaultAssumptions)}>
            <RotateCcw />
            Reset assumptions
          </Button>
        }
      >
        <div className="assumption-grid">
          {assumptionFields.map((f) => (
            <label key={f.key}>
              {f.label} · {f.unit}
              <input
                aria-label={f.label}
                type="number"
                min="0"
                max={f.max}
                step="1"
                value={assumptions[f.key]}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  if (Number.isFinite(n))
                    setAssumptions({ ...assumptions, [f.key]: Math.max(0, Math.min(f.max, n)) });
                }}
              />
              <div>
                <Tag
                  type="Assumption"
                  note={
                    f.source
                      ? "Editable default is anchored to the discovery call."
                      : "Assumption: not provided on call"
                  }
                />{" "}
                {f.source ? (
                  <Tag
                    type="From discovery call"
                    note={
                      f.key === "reverse"
                        ? "₹160 is the midpoint of the reported ₹140–180."
                        : f.key === "seconds"
                          ? "Reported seconds discount: ~40%."
                          : "Reported not-resellable share: ~12%."
                    }
                  />
                ) : (
                  <small className="text-muted-foreground">Not provided on call</small>
                )}
              </div>
            </label>
          ))}
        </div>
        <div className="model-result">
          <div>
            <small>Illustrative return cost</small>
            <strong>{inr(result.returnCost)}</strong>
            <Tag />
          </div>
          <div>
            <small>Illustrative contribution margin</small>
            <strong>{result.margin.toFixed(1)}%</strong>
            <Tag />
          </div>
        </div>
        <div className="body-copy">
          <p>
            Return cost = customer returns × (reverse pickup + QC/repack) + refunded revenue ×
            not-resellable share × seconds discount.
          </p>
          <p>
            Margin = (net delivered revenue − modelled COGS − outbound freight − packaging − return
            cost − modelled marketing) / net delivered revenue. Marketing uses a fixed 25% of net
            revenue <Tag type="Assumption" note="Not provided on call; fixed demo model input." />.
            RTO handling and channel fees are not included; this is an incomplete illustrative
            model.
          </p>
        </div>
      </Panel>
      <div className="method-grid">
        <Panel title="Data needed for a pilot">
          <div className="body-copy">
            <h3>Breltz exports and read access</h3>
            <p>
              Shopify export · Weekly returns sheet · Meta read access · Freshdesk export · Amazon
              and Myntra reports · Shiprocket AWB and transit data.
            </p>
            <h3>Validate before measuring</h3>
            <p>
              Agree on cohort window, unit denominator, channel fee treatment, return/refund lag,
              identity joins and privacy controls. Use labelled samples to evaluate ticket themes.
            </p>
          </div>
        </Panel>
        <Panel title="Discovery reference">
          <div className="body-copy">
            <p>
              FY revenue ~₹38 crore; growth ~40%. Channel mix: Website ~55%, Amazon ~25%, Myntra
              ~12%, Corporate gifting and pop-ups ~8%. <Tag type="From discovery call" />
            </p>
            <p className="mt-3">
              COD ~35% of website orders; RTO ~17–18% of COD. Customer-initiated: Website ~21–22%,
              Myntra ~31%, Amazon ~13–14%. <Tag type="From discovery call" />
            </p>
            <p className="mt-3">
              Monthly marketing ~₹45–48 lakh: Meta ~₹28 lakh; Google ~₹9–10 lakh; Amazon Ads ~₹6
              lakh. <Tag type="From discovery call" />
            </p>
          </div>
        </Panel>
      </div>
      <Panel title="AI usage and human safeguards">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Use</th>
                <th>Input</th>
                <th>Output</th>
                <th>Evaluation</th>
                <th>Failure handling / approval</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Ticket classification</td>
                <td>Ticket text + order metadata</td>
                <td>Theme + confidence</td>
                <td>Reviewer accept rate + labelled sample</td>
                <td className="whitespace-normal max-w-64">
                  Low confidence to human review. Human approval before customer-facing changes.
                </td>
              </tr>
              <tr>
                <td>Claim-versus-spec check</td>
                <td>Ad text + approved spec</td>
                <td>Mismatch flag</td>
                <td>Product-reviewed labelled claims</td>
                <td>Human approval required; visual claims remain reviewable.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <Note>
          This demo uses seeded suggestions, not a live AI service. Verity does not predict or
          prevent all returns. Intervention results are pending measurement.
        </Note>
      </Panel>
    </>
  );
}
