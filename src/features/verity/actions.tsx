import { useState } from "react";
import { Plus, ArrowUpRight, FlaskConical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { PageTitle, Panel, Tag, Tabs, Note } from "./common";
import { useVerity } from "./state";
import { ActionForm } from "./action-form";
import { type Action, themes } from "./data";
export function Actions() {
  const { actions, updateAction } = useVerity();
  const [tab, setTab] = useState("Kanban");
  const [selected, setSelected] = useState<Action | null>(null);
  const [create, setCreate] = useState(false);
  const [reason, setReason] = useState("Laptop does not fit");
  const [laptop, setLaptop] = useState("16-inch");
  const [submitted, setSubmitted] = useState(false);
  const statuses: Action["status"][] = ["Open", "In progress", "Done"];
  return (
    <>
      <PageTitle
        title="Actions"
        subtitle="Turn evidence into accountable work. Measure outcomes, don’t assume them."
      >
        <Button size="sm" onClick={() => setCreate(true)}>
          <Plus />
          New action
        </Button>
      </PageTitle>
      <Tabs values={["Kanban", "Table", "Return flow preview"]} value={tab} onChange={setTab} />
      {tab === "Kanban" ? (
        <div className="kanban">
          {statuses.map((status) => (
            <section key={status} className="kanban-column">
              <h2>
                {status}
                <span className="status neutral">
                  {actions.filter((a) => a.status === status).length} <Tag />
                </span>
              </h2>
              {actions
                .filter((a) => a.status === status)
                .map((a) => (
                  <article className="action-card" key={a.id}>
                    <span className={`status ${a.priority === "High" ? "warn" : "neutral"}`}>
                      {a.priority} priority
                    </span>
                    <h3>{a.title}</h3>
                    <p>
                      {a.owner} · Due {a.due} <Tag type="Assumption" />
                    </p>
                    <p className="mt-2">{a.evidence}</p>
                    <div className="action-bottom">
                      <select
                        aria-label={`Status of ${a.title}`}
                        value={a.status}
                        onChange={(e) => {
                          const s = e.target.value;
                          if (s === "Open" || s === "In progress" || s === "Done")
                            updateAction(a.id, s);
                        }}
                      >
                        {statuses.map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                      <Button variant="link" size="sm" onClick={() => setSelected(a)}>
                        Track outcome
                        <ArrowUpRight size={12} />
                      </Button>
                    </div>
                  </article>
                ))}
            </section>
          ))}
        </div>
      ) : tab === "Table" ? (
        <Panel title="Action register">
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Action</th>
                  <th>Owner</th>
                  <th>Priority</th>
                  <th>Created / due</th>
                  <th>Metric to watch</th>
                  <th>Status</th>
                  <th>Outcome</th>
                </tr>
              </thead>
              <tbody>
                {actions.map((a) => (
                  <tr key={a.id}>
                    <td className="max-w-72 whitespace-normal">
                      <strong>{a.title}</strong>
                      <div className="cell-sub">{a.evidence}</div>
                    </td>
                    <td>{a.owner}</td>
                    <td>{a.priority}</td>
                    <td>
                      {a.created} / {a.due}
                      <Tag type="Assumption" />
                    </td>
                    <td>{a.metric}</td>
                    <td>
                      <select
                        aria-label={`Status of ${a.title}`}
                        value={a.status}
                        onChange={(e) => {
                          const s = e.target.value;
                          if (s === "Open" || s === "In progress" || s === "Done")
                            updateAction(a.id, s);
                        }}
                      >
                        {statuses.map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <Button variant="link" size="sm" onClick={() => setSelected(a)}>
                        Track outcome
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      ) : (
        <Panel
          title="Customer return flow prototype"
          subtitle="Not connected to Shopify or customer communications"
          aside={<FlaskConical size={17} className="text-primary" />}
        >
          <form
            className="form-grid p-5 max-w-xl"
            onSubmit={(e) => {
              e.preventDefault();
              setSubmitted(true);
            }}
          >
            <label>
              Order ID
              <input required placeholder="BL-10400" />
            </label>
            <label>
              Structured reason
              <select
                aria-label="Return reason"
                value={reason}
                onChange={(e) => {
                  setReason(e.target.value);
                  setSubmitted(false);
                }}
              >
                {themes.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            {reason === "Laptop does not fit" && (
              <>
                <label>
                  Your laptop size
                  <select
                    aria-label="Laptop size"
                    value={laptop}
                    onChange={(e) => setLaptop(e.target.value)}
                  >
                    {["13-inch", "14-inch", "15.6-inch", "16-inch", "Other"].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
                {laptop === "16-inch" && (
                  <Note>
                    Pending Product approval: try the dedicated laptop compartment without forcing
                    the zip. The approved fit is up to 15.6-inch; a 16-inch device may be tight. If
                    it still does not fit, continue the return.
                  </Note>
                )}
              </>
            )}
            <label>
              Anything else?
              <textarea placeholder="Tell us what did not match your expectations" />
            </label>
            <Button type="submit">Submit prototype return</Button>
            {submitted && (
              <Note>
                Prototype return recorded for this preview only. No customer return was initiated.
              </Note>
            )}
            <p className="text-xs text-muted-foreground">
              Intervention success rate: <strong>Pending measurement</strong>
            </p>
          </form>
        </Panel>
      )}
      <Note>
        Done means the task is completed, not that returns improved. All outcome results stay
        “Pending measurement” until evaluated.
      </Note>
      <Dialog
        open={!!selected}
        onOpenChange={(v) => {
          if (!v) setSelected(null);
        }}
      >
        <DialogContent>
          <DialogTitle>Track outcome</DialogTitle>
          <DialogDescription>{selected?.title}</DialogDescription>
          <div className="detail-block">
            <h3>Metric to watch</h3>
            <p>{selected?.metric}</p>
          </div>
          <div className="form-row">
            <div>
              <p className="text-xs text-muted-foreground">Baseline</p>
              <p className="mt-2">{selected?.baseline}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Target</p>
              <p className="mt-2">{selected?.target}</p>
            </div>
          </div>
          <Tag type="Assumption" />
          <div className="model-result mx-0 mt-4 mb-0">
            <div>
              <small>Result</small>
              <h3 className="mt-2 font-semibold">Pending measurement</h3>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">No improvement has been asserted.</p>
        </DialogContent>
      </Dialog>
      <ActionForm
        open={create}
        title=""
        evidence="Manual investigation · evidence pending"
        onClose={() => setCreate(false)}
      />
    </>
  );
}
