
import { useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  RotateCcw,
  ChartNoAxesCombined,
  ShieldCheck,
  MessageSquareText,
  ListChecks,
  BookOpen,
  PanelLeftClose,
  Bell,
  ChevronDown,
  ChevronRight,
  FlaskConical,
  Info,
  CircleHelp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tag } from "./common";

const links = [
  { to: "/", title: "Overview", icon: LayoutDashboard },
  { to: "/returns", title: "Returns", icon: RotateCcw },
  { to: "/campaigns", title: "Campaign performance", icon: ChartNoAxesCombined },
  { to: "/claims", title: "Claims and listings", icon: ShieldCheck },
  { to: "/feedback", title: "Customer feedback", icon: MessageSquareText },
  { to: "/actions", title: "Actions", icon: ListChecks },
  { to: "/methodology", title: "Methodology", icon: BookOpen },
] as const;

export function VerityShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [legend, setLegend] = useState(false);
  const path = useRouterState({ select: (s) => s.location.pathname });
  const current = links.find((l) => l.to === path)?.title ?? "Overview";

  return (
    <div className={`app-shell ${collapsed ? "collapsed" : ""}`}>
      <aside className={`sidebar ${collapsed ? "mini" : ""}`}>
        <div className="brand">
          <Link to="/" className="wordmark" aria-label="Verity overview">
            <img
              src="/Logo_Verity.png"
              alt="Verity"
              className="brand-mark"
            />
            {!collapsed && "Verity"}
          </Link>
          {!collapsed && <p className="brand-subtitle">Return and Revenue Intelligence</p>}
        </div>

        {!collapsed && (
          <div className="workspace">
            <div className="workspace-logo">b.</div>
            <div>
              <strong>Breltz Bags</strong>
              <small>Bengaluru, India</small>
            </div>
            <ChevronDown size={13} className="ml-auto text-muted-foreground" />
          </div>
        )}

        {!collapsed && <div className="nav-label">Workspace</div>}

        <nav aria-label="Main navigation">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              search={{ sku: "", channel: "", detail: false, campaign: "", focus: "" }}
              title={l.title}
              className={`nav-item ${path === l.to ? "active" : ""}`}
            >
              <l.icon />
              {!collapsed && <span>{l.title}</span>}
            </Link>
          ))}
        </nav>

        {!collapsed && (
          <div className="sidebar-bottom">
            <Button variant="ghost" size="sm" onClick={() => setLegend((v) => !v)}>
              <CircleHelp />
              Data and tags
            </Button>

            {legend && (
              <p className="mt-2 text-xs leading-6 text-muted-foreground">
                Discovery call: reported reference.
                <br />
                Illustrative: synthetic data.
                <br />
                Assumption: editable input.
              </p>
            )}

            <div className="profile mt-5">
              <div className="avatar">BM</div>
              <div>
                <strong className="text-xs">Breltz workspace</strong>
                <small>Demo environment</small>
              </div>
            </div>

            <div className="powered">
              Built by <strong>hawky.ai</strong>
            </div>
          </div>
        )}
      </aside>

      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Toggle sidebar"
              title="Collapse or expand sidebar"
              onClick={() => setCollapsed((v) => !v)}
            >
              <PanelLeftClose />
            </Button>
            <span>Workspace</span>
            <b className="mobile-brand">Verity</b>
            <ChevronRight size={12} />
            <strong>{current}</strong>
          </div>

          <div className="topbar-right">
            <span className="sync-text">Breltz · Demo workspace</span>
            <span className="demo-label">Demo mode</span>
            <Button
              variant="ghost"
              size="icon"
              title="No new notifications"
              aria-label="Notifications"
              onClick={() => setLegend((v) => !v)}
            >
              <Bell />
            </Button>
            <div className="avatar">BM</div>
          </div>
        </header>

        <div className="demo-banner">
          <FlaskConical size={13} />
          <strong>Synthetic demo data. Not Breltz actuals.</strong>
          <Info size={12} />
        </div>

        <main className="main-content">
          {children}
          <footer className="footer-legend">
            <strong>Data and tags</strong>
            <Tag type="From discovery call" />
            <Tag />
            <Tag type="Assumption" />
            <span className="right">Verity by Hawky.ai · Breltz demo</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
