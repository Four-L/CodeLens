// components/dashboard/ComplexityDetail.tsx
import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { ChevronUp, ChevronDown, ChevronsUpDown } from "lucide-react";
import type { ComplexityResult } from "../../types";

interface Props { items: ComplexityResult[] }
type SortKey = "function_name" | "complexity" | "rank" | "file";
type SortDir = "asc" | "desc";

const RANK_ORDER: Record<string, number> = { A:1, B:2, C:3, D:4, E:5, F:6 };
const RANK_COLOR: Record<string, string> = {
  A: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20",
  B: "text-cyan-400    bg-cyan-400/10    border-cyan-400/20",
  C: "text-amber-400   bg-amber-400/10   border-amber-400/20",
  D: "text-orange-400  bg-orange-400/10  border-orange-400/20",
  E: "text-red-400     bg-red-400/10     border-red-400/20",
  F: "text-red-500     bg-red-500/10     border-red-500/20",
};

export function ComplexityDetail({ items }: Props) {
  const [sortKey, setSortKey] = useState<SortKey>("complexity");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [filter, setFilter]   = useState("");

  const sorted = useMemo(() => {
    const filtered = items.filter(
      (i) =>
        i.function_name.toLowerCase().includes(filter.toLowerCase()) ||
        i.file.toLowerCase().includes(filter.toLowerCase()),
    );
    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortKey === "complexity") cmp = a.complexity - b.complexity;
      else if (sortKey === "rank")  cmp = RANK_ORDER[a.rank] - RANK_ORDER[b.rank];
      else cmp = String(a[sortKey]).localeCompare(String(b[sortKey]));
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [items, sortKey, sortDir, filter]);

  const toggle = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("desc"); }
  };

  const SortIcon = ({ k }: { k: SortKey }) =>
    sortKey !== k ? <ChevronsUpDown className="h-3 w-3 opacity-40" /> :
    sortDir === "asc" ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />;

  return (
    <motion.div
      initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.3 }}
      className="glass rounded-2xl overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 p-5 border-b border-white/[0.05]">
        <div>
          <h3 className="font-display font-semibold">Complexity Details</h3>
          <p className="text-xs text-muted">{sorted.length} of {items.length} functions</p>
        </div>
        <input
          value={filter} onChange={(e) => setFilter(e.target.value)}
          placeholder="Filter by function or file…"
          className="text-xs rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 outline-none focus:border-violet-500/50 text-white placeholder:text-muted w-56"
        />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs text-muted bg-white/[0.02]">
              {([["function_name","Function"],["file","File"],["complexity","Complexity"],["rank","Rank"]] as [SortKey,string][]).map(([k,label]) => (
                <th key={k} className="text-left font-medium px-5 py-3">
                  <button onClick={() => toggle(k)} className="flex items-center gap-1 hover:text-white transition-colors">
                    {label} <SortIcon k={k} />
                  </button>
                </th>
              ))}
              <th className="text-left font-medium px-5 py-3">Bar</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((item, i) => (
              <tr key={i} className="border-t border-white/[0.04] hover:bg-white/[0.02] transition-colors">
                <td className="px-5 py-3 font-mono text-xs text-white/85">{item.function_name}</td>
                <td className="px-5 py-3 text-xs text-muted truncate max-w-[180px]">
                  {item.file}:{item.line}
                </td>
                <td className="px-5 py-3 font-mono text-sm font-semibold">{item.complexity}</td>
                <td className="px-5 py-3">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${RANK_COLOR[item.rank] ?? "text-muted"}`}>
                    {item.rank}
                  </span>
                </td>
                <td className="px-5 py-3 w-32">
                  <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${Math.min((item.complexity / 25) * 100, 100)}%`,
                        background: item.complexity <= 5 ? "#34d399"
                          : item.complexity <= 10 ? "#22d3ee"
                          : item.complexity <= 15 ? "#fbbf24"
                          : "#f87171",
                      }}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {sorted.length === 0 && (
          <div className="text-center py-10 text-muted text-sm">No functions match your filter.</div>
        )}
      </div>
    </motion.div>
  );
}
