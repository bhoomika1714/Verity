import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useVerity } from "./state";
export function ActionForm({
  evidence,
  title,
  open,
  onClose,
}: {
  evidence: string;
  title: string;
  open: boolean;
  onClose: () => void;
}) {
  const { addAction } = useVerity();
  const navigate = useNavigate();
  const [owner, setOwner] = useState("Growth");
  const [priority, setPriority] = useState("High");
  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) onClose();
      }}
    >
      <DialogContent>
        <DialogTitle>Create corrective action</DialogTitle>
        <DialogDescription>Evidence linked. Outcome remains pending measurement.</DialogDescription>
        <form
          className="form-grid"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            addAction({
              title: String(f.get("title")),
              owner,
              priority,
              due: String(f.get("due")),
              evidence: String(f.get("evidence")),
              metric: String(f.get("metric")),
              baseline: "To be measured",
              target: String(f.get("target")) || "To be measured",
            });
            onClose();
            navigate({ to: "/actions" });
          }}
        >
          <label>
            Title
            <input name="title" defaultValue={title} required maxLength={150} />
          </label>
          <div className="form-row">
            <label>
              Owner
              <select
                aria-label="Action owner"
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
              >
                {["Growth", "Catalogue", "Product", "CX", "Ops"].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
            <label>
              Priority
              <select value={priority} onChange={(e) => setPriority(e.target.value)}>
                {["High", "Medium", "Low"].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
          </div>
          <label>
            Due date
            <input type="date" name="due" defaultValue="2026-12-15" required min="2026-11-28" />
          </label>
          <label>
            Linked evidence
            <textarea name="evidence" defaultValue={evidence} required />
          </label>
          <label>
            Metric to watch
            <input name="metric" defaultValue="Website customer-initiated return rate" required />
          </label>
          <label>
            Target
            <input name="target" placeholder="To be measured" />
          </label>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Create action</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
