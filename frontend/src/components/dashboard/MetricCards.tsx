// components/dashboard/MetricCards.tsx
import { motion } from "framer-motion";
import { TrendingUp, TrendingDown } from "lucide-react";
import {
  ResponsiveContainer, RadialBarChart, RadialBar, PolarAngleAxis,
} from "recharts";
import type { AnalysisResult } from "../../types";
import { gradeColor } from "../../lib/utils";

interface Props {
  data: AnalysisResult;
}

export function MetricCards({ data }: Props) {
  const { quality_score, technical_debt, maintainability_index,
          reliability_grade, security_grade, maintainability_grade } = data;

  const radialData = [{ name: "MI", value: maintainability_index, fill: "url(#mGrad)" }];

  return (
    <div className="grid lg:grid-cols-12 gap-4">
      {/* Quality Score */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="lg:col-span-5 glass rounded-2xl p-6 relative overflow-hidden"
      >
        <div className="absolute -top-20 -right-20 h-60 w-60 rounded-full bg-violet-500/20 blur-3xl pointer-events-none" />
        <div className="relative">
          <p className="text-xs uppercase tracking-widest text-muted">Quality Score</p>
          <div className="flex items-end gap-4 mt-4">
            <div className="font-display text-8xl font-semibold leading-none gradient-text">
              {quality_score}
            </div>
            <div className="pb-3">
              <div className="text-2xl text-muted font-display">/100</div>
              <div className="flex items-center gap-1 text-xs text-emerald-400 mt-1">
                <TrendingUp className="h-3 w-3" />
                +6 vs last scan
              </div>
            </div>
          </div>
          <div className="mt-6 h-2 rounded-full bg-white/5 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${quality_score}%` }}
              transition={{ duration: 1, delay: 0.4 }}
              className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"
            />
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3 text-xs">
            <GradePill label="Reliability" grade={reliability_grade} />
            <GradePill label="Security" grade={security_grade} />
            <GradePill label="Maintain." grade={maintainability_grade} />
          </div>
        </div>
      </motion.div>

      {/* Technical Debt */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="lg:col-span-4 glass rounded-2xl p-6"
      >
        <p className="text-xs uppercase tracking-widest text-muted">Technical Debt</p>
        <div className="mt-4 flex items-end gap-2">
          <div className="font-display text-5xl font-semibold">{technical_debt.total_days}</div>
          <div className="pb-2 text-muted text-sm">days</div>
        </div>
        <div className="flex items-center gap-1 text-xs text-emerald-400 mt-1">
          <TrendingDown className="h-3 w-3" /> -1.1d this week
        </div>
        <div className="mt-5 space-y-2.5 text-xs">
          <DebtRow label="Duplications" hours={`${technical_debt.duplication_hours}h`}
            pct={Math.round((technical_debt.duplication_hours / (technical_debt.duplication_hours + technical_debt.complexity_hours + technical_debt.smell_hours)) * 100)} />
          <DebtRow label="Complexity" hours={`${technical_debt.complexity_hours}h`}
            pct={Math.round((technical_debt.complexity_hours / (technical_debt.duplication_hours + technical_debt.complexity_hours + technical_debt.smell_hours)) * 100)} />
          <DebtRow label="Code smells" hours={`${technical_debt.smell_hours}h`}
            pct={Math.round((technical_debt.smell_hours / (technical_debt.duplication_hours + technical_debt.complexity_hours + technical_debt.smell_hours)) * 100)} />
        </div>
      </motion.div>

      {/* Maintainability Radial */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="lg:col-span-3 glass rounded-2xl p-6 flex flex-col"
      >
        <p className="text-xs uppercase tracking-widest text-muted">Maintainability</p>
        <div className="flex-1 relative -mx-3">
          <ResponsiveContainer width="100%" height={160}>
            <RadialBarChart
              innerRadius="70%" outerRadius="100%"
              data={radialData} startAngle={90} endAngle={-270}
            >
              <defs>
                <linearGradient id="mGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#22d3ee" />
                  <stop offset="100%" stopColor="#8b5cf6" />
                </linearGradient>
              </defs>
              <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
              <RadialBar dataKey="value" cornerRadius={20}
                background={{ fill: "rgba(255,255,255,0.04)" }} />
            </RadialBarChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="font-display text-3xl font-semibold">{maintainability_grade}</div>
            <div className="text-[10px] text-muted uppercase tracking-wider">Rating</div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function GradePill({ label, grade }: { label: string; grade: string }) {
  return (
    <div className={`rounded-lg border px-3 py-2 ${gradeColor(grade)}`}>
      <div className="text-[10px] uppercase tracking-wider opacity-80">{label}</div>
      <div className="font-display text-lg font-semibold">{grade}</div>
    </div>
  );
}

function DebtRow({ label, hours, pct }: { label: string; hours: string; pct: number }) {
  return (
    <div>
      <div className="flex items-center justify-between text-xs mb-1">
        <span className="text-muted">{label}</span>
        <span className="font-mono">{hours}</span>
      </div>
      <div className="h-1 bg-white/5 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
