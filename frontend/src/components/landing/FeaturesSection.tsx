// components/landing/FeaturesSection.tsx
import { motion } from "framer-motion";
import { Brain, Gauge, GitBranch, ShieldCheck, Sparkles, Zap } from "lucide-react";

const FEATURES = [
  { icon: Gauge,      title: "Quality Score",      desc: "Single number to track health across every PR — calibrated by AI." },
  { icon: Brain,      title: "AI Suggestions",     desc: "Context-aware fixes with the full reasoning behind each recommendation." },
  { icon: GitBranch,  title: "GitHub Native",      desc: "Analyze any public repo or connect private projects in one click." },
  { icon: ShieldCheck,title: "Security First",     desc: "Detect vulnerable patterns and outdated practices before they ship." },
  { icon: Zap,        title: "Instant Insights",   desc: "Most repositories analyzed in under 30 seconds, end-to-end." },
  { icon: Sparkles,   title: "Beautiful Reports",  desc: "Share rich, interactive dashboards with your team and stakeholders." },
];

export function FeaturesSection() {
  return (
    <section id="features" className="relative px-6 py-24">
      <div className="mx-auto max-w-6xl">
        <div className="text-center mb-14">
          <p className="text-xs uppercase tracking-widest text-cyan-400 font-medium mb-3">
            Why CodeLens
          </p>
          <h2 className="font-display text-3xl md:text-5xl font-semibold tracking-tight">
            A developer toolkit, not a checkbox.
          </h2>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((f, i) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.06 }}
                className="glass rounded-xl p-6 hover:border-violet-500/30 transition-colors group"
              >
                <div className="h-10 w-10 rounded-xl bg-white/5 border border-white/[0.07] flex items-center justify-center mb-4 group-hover:bg-gradient-to-br group-hover:from-violet-500 group-hover:to-cyan-400 transition-all">
                  <Icon className="h-5 w-5 text-white" />
                </div>
                <h3 className="font-display font-semibold text-lg">{f.title}</h3>
                <p className="text-sm text-muted mt-1.5 leading-relaxed">{f.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
