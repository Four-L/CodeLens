// components/dashboard/Dashboard.tsx
import { useState } from "react";
import { motion } from "framer-motion";
import { Search, Bell, ChevronRight, GitCommit, ArrowLeft } from "lucide-react";
import { Sidebar, type SidebarTab } from "./Sidebar";
import { MetricCards } from "./MetricCards";
import { Charts } from "./Charts";
import { IssuesTable } from "./IssuesTable";
import { AISuggestions } from "./AISuggestions";
import { ComplexityDetail } from "./ComplexityDetail";
import { HistoryView } from "./HistoryView";
import type { AnalysisResult } from "../../types";
import type { AnalysisHistoryEntry } from "../../hooks/useAnalysis";

interface Props {
  data: AnalysisResult;
  history: AnalysisHistoryEntry[];
  onBack: () => void;
  onLoadHistory: (entry: AnalysisHistoryEntry) => void;
  onClearHistory: () => void;
}

export function Dashboard({ data, history, onBack, onLoadHistory, onClearHistory }: Props) {
  const [activeTab, setActiveTab] = useState<SidebarTab>("overview");

  return (
    <div className="min-h-screen flex bg-background">
      <Sidebar
        active={activeTab}
        onChange={setActiveTab}
        onBack={onBack}
        issueCount={data.issues.length}
        aiCount={data.ai_suggestions.length}
      />

      <main className="flex-1 min-w-0 flex flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-20 glass-strong border-b border-white/[0.06] px-6 py-3 flex items-center gap-4">
          <button onClick={onBack} className="lg:hidden text-muted hover:text-white transition-colors">
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-2 text-sm text-muted">
            <span>Projects</span>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-white font-medium">acme/checkout-service</span>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <div className="hidden md:flex items-center gap-2 rounded-xl bg-white/[0.04] border border-white/[0.06] px-3 py-1.5 text-sm text-muted w-64 focus-within:border-violet-500/40 transition-colors">
              <Search className="h-4 w-4 shrink-0" />
              <input className="bg-transparent outline-none flex-1 text-sm placeholder:text-muted" placeholder="Search files, issues…" />
              <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 border border-white/[0.08] font-mono text-muted">⌘K</kbd>
            </div>
            <button className="h-9 w-9 rounded-xl border border-white/[0.06] bg-white/[0.03] hover:bg-white/[0.06] flex items-center justify-center text-muted hover:text-white transition-colors">
              <Bell className="h-4 w-4" />
            </button>
            <div className="h-9 w-9 rounded-full bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center text-xs font-bold text-white">
              AN
            </div>
          </div>
        </header>

        {/* Page content */}
        <div className="flex-1 p-6 space-y-6 max-w-[1400px] w-full mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-wrap items-end justify-between gap-4"
          >
            <div>
              <h1 className="font-display text-3xl font-semibold tracking-tight">
                {activeTab === "overview"  && "Analysis Overview"}
                {activeTab === "results"   && "Analysis Results"}
                {activeTab === "issues"    && "Code Issues"}
                {activeTab === "ai"        && "AI Suggestions"}
                {activeTab === "history"   && "History"}
              </h1>
              <p className="text-sm text-muted mt-1">
                Last analyzed{" "}
                <span className="text-white">
                  {new Date(data.analyzed_at).toLocaleString("en-US", { hour: "2-digit", minute: "2-digit" })}
                </span>
                {" "}· {data.branch ?? "main"} ·{" "}
                <span className="font-mono">{data.commit ?? "—"}</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button className="flex items-center gap-1.5 text-sm px-3 py-2 rounded-xl border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.06] transition-colors text-white/80">
                <GitCommit className="h-3.5 w-3.5" /> Compare
              </button>
              <button
                onClick={onBack}
                className="text-sm px-4 py-2 rounded-xl bg-gradient-to-r from-violet-500 to-cyan-400 text-white font-medium hover:opacity-90 transition-opacity"
              >
                Re-analyze
              </button>
            </div>
          </motion.div>

          {/* Tab views */}
          {(activeTab === "overview" || activeTab === "results") && (
            <>
              <MetricCards data={data} />
              <Charts data={data} />
              {activeTab === "results" && <ComplexityDetail items={data.complexity_details} />}
            </>
          )}

          {activeTab === "issues" && <IssuesTable issues={data.issues} />}

          {activeTab === "ai" && <AISuggestions suggestions={data.ai_suggestions} />}

          {activeTab === "history" && (
            <HistoryView
              history={history}
              onLoad={onLoadHistory}
              onClear={onClearHistory}
            />
          )}

          <div className="h-8" />
        </div>
      </main>
    </div>
  );
}
