// components/dashboard/HistoryView.tsx
import { motion } from "framer-motion";
import { Clock, FileCode2, Github, Upload, RotateCcw, Trash2 } from "lucide-react";
import type { AnalysisHistoryEntry } from "../../hooks/useAnalysis";

interface Props {
  history: AnalysisHistoryEntry[];
  onLoad: (entry: AnalysisHistoryEntry) => void;
  onClear: () => void;
}

const SOURCE_ICON = {
  paste:  FileCode2,
  upload: Upload,
  github: Github,
};

const SOURCE_LABEL = {
  paste:  "Pasted code",
  upload: "File upload",
  github: "GitHub repo",
};

function scoreColor(s: number) {
  if (s >= 80) return "text-emerald-400";
  if (s >= 60) return "text-cyan-400";
  if (s >= 40) return "text-amber-400";
  return "text-red-400";
}

function scoreBg(s: number) {
  if (s >= 80) return "bg-emerald-400/10 border-emerald-400/20";
  if (s >= 60) return "bg-cyan-400/10 border-cyan-400/20";
  if (s >= 40) return "bg-amber-400/10 border-amber-400/20";
  return "bg-red-400/10 border-red-400/20";
}

function formatTime(date: Date) {
  const now = Date.now();
  const diff = now - date.getTime();
  if (diff < 60_000) return "just now";
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  return date.toLocaleDateString();
}

export function HistoryView({ history, onLoad, onClear }: Props) {
  if (history.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-2xl p-12 text-center"
      >
        <Clock className="h-10 w-10 text-muted mx-auto mb-4 opacity-40" />
        <h3 className="font-display font-semibold text-lg">No history yet</h3>
        <p className="text-sm text-muted mt-2">
          Each analysis you run will appear here. Up to 10 entries are saved.
        </p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-display font-semibold">Analysis History</h3>
          <p className="text-xs text-muted">{history.length} recent scans</p>
        </div>
        <button
          onClick={onClear}
          className="flex items-center gap-1.5 text-xs text-muted hover:text-red-400 transition-colors px-3 py-1.5 rounded-lg hover:bg-red-400/10 border border-transparent hover:border-red-400/20"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Clear all
        </button>
      </div>

      {/* Cards */}
      <div className="space-y-3">
        {history.map((entry, i) => {
          const Icon = SOURCE_ICON[entry.source];
          const score = entry.result.quality_score;
          return (
            <motion.div
              key={entry.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass rounded-xl p-4 flex items-center gap-4 hover:border-violet-500/30 transition-colors group"
            >
              {/* Source icon */}
              <div className="h-10 w-10 rounded-xl bg-white/[0.05] border border-white/[0.07] flex items-center justify-center shrink-0">
                <Icon className="h-4 w-4 text-muted group-hover:text-white transition-colors" />
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="font-mono text-sm text-white/90 truncate">{entry.label}</div>
                <div className="flex items-center gap-3 mt-0.5 text-xs text-muted">
                  <span>{SOURCE_LABEL[entry.source]}</span>
                  <span>·</span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {formatTime(entry.analyzedAt)}
                  </span>
                  <span>·</span>
                  <span>{entry.result.issues.length} issues</span>
                </div>
              </div>

              {/* Score badge */}
              <div className={`shrink-0 rounded-lg border px-3 py-1.5 text-center ${scoreBg(score)}`}>
                <div className={`font-display text-xl font-semibold ${scoreColor(score)}`}>
                  {score}
                </div>
                <div className="text-[9px] text-muted uppercase tracking-wider">score</div>
              </div>

              {/* Load button */}
              <button
                onClick={() => onLoad(entry)}
                className="shrink-0 flex items-center gap-1.5 text-xs text-muted hover:text-white px-3 py-1.5 rounded-lg border border-transparent hover:border-white/[0.08] hover:bg-white/[0.05] transition-all"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Load
              </button>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
