// components/dashboard/Charts.tsx
import { motion } from "framer-motion";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis,
  Tooltip, BarChart, Bar, CartesianGrid,
} from "recharts";
import type { AnalysisResult } from "../../types";

interface Props {
  data: AnalysisResult;
}

const TOOLTIP_STYLE = {
  background: "oklch(0.16 0.028 268)",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: "8px",
  fontSize: "12px",
  color: "#e2e8f0",
};

export function Charts({ data }: Props) {
  const { trend, duplication_by_module, cyclomatic_complexity_avg } = data;

  const complexityStatus =
    cyclomatic_complexity_avg <= 5 ? "Excellent" :
    cyclomatic_complexity_avg <= 10 ? "Healthy" :
    cyclomatic_complexity_avg <= 15 ? "Warning" : "Critical";

  const statusColor =
    complexityStatus === "Excellent" ? "bg-emerald-400/10 text-emerald-400 border-emerald-400/20" :
    complexityStatus === "Healthy" ? "bg-emerald-400/10 text-emerald-400 border-emerald-400/20" :
    complexityStatus === "Warning" ? "bg-amber-400/10 text-amber-400 border-amber-400/20" :
    "bg-red-400/10 text-red-400 border-red-400/20";

  return (
    <div className="grid lg:grid-cols-2 gap-4">
      {/* Complexity Trend */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass rounded-2xl p-6"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-display font-semibold">Cyclomatic Complexity</h3>
            <p className="text-xs text-muted mt-0.5">
              14-day trend · avg <span className="text-foreground font-mono">{cyclomatic_complexity_avg}</span>
            </p>
          </div>
          <span className={`text-xs px-2 py-1 rounded-md border ${statusColor}`}>
            {complexityStatus}
          </span>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={trend} margin={{ left: -20, right: 8, top: 8 }}>
            <defs>
              <linearGradient id="cGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.5} />
                <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
            <XAxis dataKey="day" stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} axisLine={false} />
            <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={TOOLTIP_STYLE} />
            <Area
              type="monotone" dataKey="complexity"
              stroke="#8b5cf6" fill="url(#cGrad)" strokeWidth={2}
              name="Complexity"
            />
          </AreaChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Duplication Bar Chart */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="glass rounded-2xl p-6"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-display font-semibold">Code Duplication</h3>
            <p className="text-xs text-muted mt-0.5">% of duplicated lines per module</p>
          </div>
          <span className="text-xs px-2 py-1 rounded-md border bg-amber-400/10 text-amber-400 border-amber-400/20">
            Watch
          </span>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={duplication_by_module} margin={{ left: -20, right: 8, top: 8 }}>
            <defs>
              <linearGradient id="bGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22d3ee" />
                <stop offset="100%" stopColor="#8b5cf6" />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
            <XAxis dataKey="module" stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} axisLine={false} />
            <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} axisLine={false} />
            <Tooltip cursor={{ fill: "rgba(255,255,255,0.04)" }} contentStyle={TOOLTIP_STYLE} />
            <Bar dataKey="value" fill="url(#bGrad)" radius={[6, 6, 0, 0]} name="Duplication %" />
          </BarChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  );
}
