import { createContext, useContext, useState, type ReactNode } from "react";
import { defaultAssumptions, initialActions, type Action, type Assumptions } from "./data";
type State = {
  actions: Action[];
  addAction: (a: Omit<Action, "id" | "created" | "status">) => void;
  updateAction: (id: string, status: Action["status"]) => void;
  assumptions: Assumptions;
  setAssumptions: (a: Assumptions) => void;
  spec: number;
  setSpec: (n: number) => void;
  reviews: Record<string, string>;
  review: (id: string, theme: string) => void;
};
const Context = createContext<State | null>(null);
export function VerityProvider({ children }: { children: ReactNode }) {
  const [actions, setActions] = useState(initialActions);
  const [assumptions, setAssumptions] = useState(defaultAssumptions);
  const [spec, setSpec] = useState(15.6);
  const [reviews, setReviews] = useState<Record<string, string>>({});
  return (
    <Context.Provider
      value={{
        actions,
        assumptions,
        setAssumptions,
        spec,
        setSpec,
        reviews,
        review: (id, theme) => setReviews((r) => ({ ...r, [id]: theme })),
        addAction: (a) =>
          setActions((p) => [
            { ...a, id: `ACT-${p.length + 1}`, created: "2026-11-28", status: "Open" },
            ...p,
          ]),
        updateAction: (id, status) =>
          setActions((p) => p.map((a) => (a.id === id ? { ...a, status } : a))),
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useVerity() {
  const s = useContext(Context);
  if (!s) throw new Error("Verity context missing");
  return s;
}
