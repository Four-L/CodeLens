// components/dashboard/IssuesTable.tsx
import { useState } from "react";
import { motion } from "framer-motion";
import { FileCode2, Filter } from "lucide-react";
import type { CodeIssue, SeverityFilter } from "../../types";
import { severityColor } from "../../lib/utils";

interface Props {
  issues: CodeIssue[];
}

const FILTERS: SeverityFilter[] = ["all", "high", "medium", "low"];

export function IssuesTable({ issues }: Props) {
  const [filter, setFilter] = useState<SeverityFilter>("all");

  const filtered = filter === "all" ? issues : issues.filter((i) => i.severity === filter);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="glass rounded-2xl overflow-hidden"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-5 border-b border-white/5">
        <div>
          <h3 className="font-display font-semibold">Code Issues</h3>
          <p className="text-xs text-muted">
            {filtered.length} of {issues.length} issues
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Filter className="h-3.5 w-3.5 text-muted" />
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`text-xs px-2.5 py-1 rounded-md border capitalize transition-colors ${
                filter === f
                  ? "bg-white/[0.08] border-white/10 text-white"
                  : "border-transparent text-muted hover:text-white hover:bg-white/[0.03]"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs text-muted bg-white/[0.02]">
              <th className="text-left font-medium px-5 py-3">File</th>
              <th className="text-left font-medium px-5 py-3 hidden sm:table-cell">Type</th>
              <th className="text-left font-medium px-5 py-3">Severity</th>
              <th className="text-left font-medium px-5 py-3 hidden md:table-cell">Line</th>
              <th className="text-left font-medium px-5 py-3">Description</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((issue, i) => (
              <tr key={i} className="border-t border-white/[0.04] hover:bg-white/[0.02] transition-colors">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-2 font-mono text-xs text-white/80">
                    <FileCode2 className="h-3.5 w-3.5 text-muted shrink-0" />
                    <span className="truncate max-w-[140px]">{issue.file}</span>
                  </div>
                </td>
                <td className="px-5 py-3 text-muted hidden sm:table-cell">{issue.type}</td>
                <td className="px-5 py-3">
                  <span className={`text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded border ${severityColor(issue.severity)}`}>
                    {issue.severity}
                  </span>
                </td>
                <td className="px-5 py-3 font-mono text-xs text-muted hidden md:table-cell">
                  L{issue.line}
                </td>
                <td className="px-5 py-3 text-white/80 text-xs">{issue.message}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="text-center py-12 text-muted text-sm">
            No {filter === "all" ? "" : filter} issues found.
          </div>
        )}
      </div>
    </motion.div>
  );
}
