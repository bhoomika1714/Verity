import { useState } from "react";
import { ArrowRight, Plus, Check, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageTitle, Panel, Tag, Note, Select } from "./common";
import { useVerity } from "./state";
import { ActionForm } from "./action-form";
export const claims = [
  {
    name: "Agency carousel",
    claim: "Fits up to 16-inch laptops",
    status: "Mismatch",
    issue: "16-inch is tight and strains the zip; approved specification is 15.6-inch.",
    title: "Fix 16-inch laptop-fit overlay",
    owner: "Growth",
  },
  {
    name: "Riya UGC video",
    claim: "Roomy bag and laptop demonstration",
    status: "Needs review",
    issue:
      "Expectation risk: petite creator, wide phone shot; laptop likely a 13-inch Air. Not a verified text mismatch.",
    title: "Review Riya laptop-size demonstration",
    owner: "Growth",
  },
  {
    name: "Myntra Commuter listing",
    claim: "30 litres · legacy zip-in sleeve photos",
    status: "Mismatch",
    issue: "Current product is 28L with updated sleeve. Listing still shows legacy product.",
    title: "Update Myntra capacity title and legacy sleeve photos",
    owner: "Catalogue",
  },
  {
    name: "Amazon Commuter listing",
    claim: "28L · updated product photos",
    status: "Match",
    issue: "Listing updated. Includes customer photos and size-comparison image.",
    title: "Monitor Amazon listing",
    owner: "Catalogue",
  },
  {
    name: "Website specifications",
    claim: "15.6-inch · dimensions in centimetres",
    status: "Needs review",
    issue: "Dimensions are text-only in Specifications tab. No size-comparison image.",
    title: "Add website size-comparison image",
    owner: "Product",
  },
  {
    name: "Ananya Dusty Rose reel",
    claim: "Dusty Rose colour in sunset footage",
    status: "Unverifiable",
    issue: "Warm sunset filters may change colour perception; human visual review required.",
    title: "Review Dusty Rose colour accuracy",
    owner: "Growth",
  },
];
export function Claims({ focus = "" }: { focus?: string }) {
  const { spec, setSpec } = useVerity();
  const [filter, setFilter] = useState(focus ? "Mismatch" : "All statuses");
  const [action, setAction] = useState<{ title: string; evidence: string } | null>(null);
  const [capacity, setCapacity] = useState(28);
  const [verified, setVerified] = useState(false);
  const rows = claims.filter((c) => filter === "All statuses" || c.status === filter);
  return (
    <>
      <PageTitle
        title="Claims and listings"
        subtitle="Check the promise against the product. Put Product in the approval loop."
      >
        <Tag type="From discovery call" />
      </PageTitle>
      <Panel
        title="Approved specification register"
        subtitle="Product-owned source of truth · session edits are draft assumptions"
        aside={<span className="status">Commuter 28L</span>}
      >
        <div className="spec-register">
          <label>
            Laptop fit (inches)
            <input
              aria-label="Approved laptop fit"
              type="number"
              step="0.1"
              min="10"
              max="20"
              value={spec}
              onChange={(e) => setSpec(Number(e.target.value))}
            />
            <Tag
              type="Assumption"
              note="Default 15.6-inch comes from the discovery call; edited values are draft Product inputs."
            />
          </label>
          <label>
            Capacity (litres)
            <input
              aria-label="Capacity"
              type="number"
              min="1"
              max="80"
              value={capacity}
              onChange={(e) => setCapacity(Number(e.target.value))}
            />
            <Tag
              type="Assumption"
              note="Default 28L comes from the discovery call; edits need Product approval."
            />
          </label>
          <div>
            <p>Approved colours</p>
            <p className="cell-sub">Black · Sage Green · Dusty Rose</p>
            <Tag type="From discovery call" />
          </div>
        </div>
      </Panel>
      <div className="filters">
        <Select
          label="Claim status"
          value={filter}
          onChange={setFilter}
          options={["All statuses", "Mismatch", "Match", "Needs review", "Unverifiable"]}
        />
        <Button variant="ghost" size="sm" onClick={() => setFilter("All statuses")}>
          Reset filters
        </Button>
      </div>
      <Panel
        title="Claim check"
        subtitle="Statuses are human-review checkpoints, not an automated verdict"
        aside={<Tag type="From discovery call" />}
      >
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Creative / listing</th>
                <th>Claim or presentation</th>
                <th>Status</th>
                <th>Corrective action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => {
                const status =
                  c.name === "Agency carousel"
                    ? spec === 16
                      ? "Match"
                      : "Mismatch"
                    : c.name.startsWith("Myntra")
                      ? capacity === 30
                        ? "Needs review"
                        : "Mismatch"
                      : c.status;
                return (
                  <tr key={c.name}>
                    <td>
                      <div className="cell-title">{c.name}</div>
                      <div className="cell-sub max-w-72 whitespace-normal leading-5">{c.issue}</div>
                    </td>
                    <td className="whitespace-normal max-w-52">
                      {c.claim}
                      {c.name === "Agency carousel" && (
                        <div className="mt-2 text-primary">
                          Approved: {spec}-inch <Tag type="Assumption" />
                        </div>
                      )}
                    </td>
                    <td>
                      <span
                        className={`status ${status === "Mismatch" ? "danger" : status === "Match" ? "" : "warn"}`}
                      >
                        {status}
                      </span>
                    </td>
                    <td>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setAction({
                            title: c.title,
                            evidence: `${c.name}: ${c.claim}. ${c.issue} Approved spec: ${spec}-inch, ${capacity}L. Pending Product approval.`,
                          })
                        }
                      >
                        <Plus />
                        Create corrective action
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <Note>
          Suggested overlay: “Fits up to {spec}-inch laptops”. A 16-inch laptop may be tight; all
          updated copy is subject to Product approval. <Tag type="From discovery call" />
        </Note>
      </Panel>
      <div className="chart-grid">
        <Panel title="Colour expectation risk" aside={<Tag type="From discovery call" />}>
          <div className="body-copy">
            <h3>Dusty Rose · sunset versus studio</h3>
            <p>
              Ananya’s Goa sunset reel uses warm filters. Complaint theme: “more brown in person”.
            </p>
            <h3>Sage Green · perception gap</h3>
            <p>
              Complaint theme: “more grey than green”. Studio photography is the reference to
              validate against.
            </p>
            <h3>
              Ticket themes <Tag />
            </h3>
            <p>Colour differs: 12 demo tickets. No causal or colour-rate finding is asserted.</p>
          </div>
        </Panel>
        <Panel
          title="Ad-copy approval workflow"
          subtitle="Current WhatsApp approval skips Product verification"
        >
          <div className="body-copy">
            <p>
              Today: Agency proposed → Growth approved → Live <Tag type="From discovery call" />
            </p>
          </div>
          <div className="workflow">
            <div className="workflow-step">
              Agency proposed<small>Draft copy</small>
            </div>
            <ArrowRight size={14} />
            <div className="workflow-step">
              Growth approved<small>Campaign review</small>
            </div>
            <ArrowRight size={14} />
            <div className="workflow-step gate">
              Product verified
              <small>{verified ? "Demo approval recorded" : "Required new gate"}</small>
              <Button
                className="mt-2"
                variant="outline"
                size="sm"
                onClick={() => setVerified((v) => !v)}
              >
                {verified ? <Check /> : <AlertTriangle />}
                {verified ? "Undo demo approval" : "Verify in prototype"}
              </Button>
            </div>
            <ArrowRight size={14} />
            <div className="workflow-step">
              Live
              <small>{verified ? "Ready for human sign-off" : "Blocked until verification"}</small>
            </div>
          </div>
        </Panel>
      </div>
      {action && (
        <ActionForm
          open
          title={action.title}
          evidence={action.evidence}
          onClose={() => setAction(null)}
        />
      )}
    </>
  );
}
