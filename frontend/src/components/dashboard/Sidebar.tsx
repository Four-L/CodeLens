// components/dashboard/Sidebar.tsx
import {
  LayoutDashboard, ListTree, AlertTriangle, Brain,
  History, Settings, ArrowLeft, Sparkles,
} from "lucide-react";

export type SidebarTab = "overview" | "results" | "issues" | "ai" | "history";

interface Props {
  active: SidebarTab;
  onChange: (tab: SidebarTab) => void;
  onBack: () => void;
  issueCount: number;
  aiCount: number;
}

const NAV_ITEMS: { id: SidebarTab; icon: typeof LayoutDashboard; label: string; badge?: "issue" | "ai" }[] = [
  { id: "overview", icon: LayoutDashboard, label: "Overview" },
  { id: "results",  icon: ListTree,        label: "Analysis Results" },
  { id: "issues",   icon: AlertTriangle,   label: "Code Issues",    badge: "issue" },
  { id: "ai",       icon: Brain,           label: "AI Suggestions", badge: "ai" },
  { id: "history",  icon: History,         label: "History" },
];

export function Sidebar({ active, onChange, onBack, issueCount, aiCount }: Props) {
  return (
    <aside className="hidden lg:flex w-64 shrink-0 flex-col glass-strong border-r border-white/[0.06] sticky top-0 h-screen">
      {/* Logo */}
      <div className="p-5 border-b border-white/[0.06]">
        <Logo />
      </div>

      {/* Navigation */}
      <div className="p-3 flex-1 overflow-y-auto">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-xs text-muted hover:text-white px-3 py-2 mb-2 transition-colors rounded-lg hover:bg-white/[0.03]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to home
        </button>

        <nav className="space-y-0.5">
          {NAV_ITEMS.map(({ id, icon: Icon, label, badge }) => {
            const isActive = active === id;
            const badgeCount = badge === "issue" ? issueCount : badge === "ai" ? aiCount : 0;
            return (
              <button
                key={id}
                onClick={() => onChange(id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${
                  isActive
                    ? "bg-white/[0.07] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]"
                    : "text-muted hover:text-white hover:bg-white/[0.03]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="flex-1 text-left">{label}</span>
                {badgeCount > 0 && (
                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 text-white">
                    {badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="mt-4 pt-4 border-t border-white/[0.05]">
          <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-muted hover:text-white hover:bg-white/[0.03] transition-colors">
            <Settings className="h-4 w-4" />
            Settings
          </button>
        </div>
      </div>

      {/* Upgrade card */}
      <div className="p-4 m-3 rounded-xl bg-violet-500/10 border border-violet-500/20">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Sparkles className="h-4 w-4 text-cyan-400" />
          Pro plan
        </div>
        <p className="text-xs text-muted mt-1">Unlimited repos & private analysis.</p>
        <button className="mt-3 w-full rounded-lg bg-gradient-to-r from-violet-500 to-cyan-400 text-white text-xs font-medium py-1.5 hover:opacity-90 transition-opacity">
          Upgrade
        </button>
      </div>
    </aside>
  );
}

function Logo() {
  return (
    <div className="flex items-center gap-2">
      <div className="relative h-8 w-8">
        <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-violet-500 to-cyan-400 opacity-90" />
        <div className="absolute inset-[3px] rounded-md bg-background flex items-center justify-center">
          <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
            <path
              d="M8 6L3 12L8 18M16 6L21 12L16 18M14 4L10 20"
              stroke="url(#lg)" strokeWidth="2.2"
              strokeLinecap="round" strokeLinejoin="round"
            />
            <defs>
              <linearGradient id="lg" x1="0" y1="0" x2="24" y2="24">
                <stop stopColor="#22d3ee" />
                <stop offset="1" stopColor="#8b5cf6" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>
      <span className="font-display font-semibold text-lg tracking-tight">CodeLens</span>
    </div>
  );
}
