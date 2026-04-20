// components/landing/Hero.tsx
import { motion } from "framer-motion";
import { Sparkles, ArrowRight } from "lucide-react";

interface Props {
  onAnalyze: () => void;
}

export function Hero({ onAnalyze }: Props) {
  return (
    <section className="relative pt-24 pb-12 px-6">
      {/* Grid background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
            maskImage: "radial-gradient(ellipse 80% 60% at 50% 40%, black, transparent 80%)",
          }}
        />
      </div>

      <div className="relative mx-auto max-w-4xl text-center">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 backdrop-blur px-3 py-1 text-xs text-muted mb-6"
        >
          <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
          <span>AI-powered static analysis · Now in beta</span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.05 }}
          className="font-display text-5xl md:text-7xl font-semibold tracking-tight leading-[1.05]"
        >
          Ship cleaner code{" "}
          <br className="hidden md:block" />
          <span className="gradient-text">your team will love</span>
        </motion.h1>

        {/* Subtext */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="mt-5 text-base md:text-lg text-muted max-w-2xl mx-auto"
        >
          Analyze your code instantly with AI. Get quality scores, technical-debt
          insights, and actionable fixes — in seconds, not sprints.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.25 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-3"
        >
          <button
            onClick={onAnalyze}
            className="flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 text-white font-medium h-12 px-6 hover:opacity-90 transition-opacity shadow-[0_0_30px_rgba(139,92,246,0.4)]"
          >
            Analyze Now
            <ArrowRight className="h-4 w-4" />
          </button>
          <button className="flex items-center gap-2 rounded-full h-12 px-6 border border-white/10 bg-white/5 hover:bg-white/10 text-white transition-colors">
            Try Free
          </button>
        </motion.div>

        {/* Trust signals */}
        <div className="mt-10 flex items-center justify-center gap-6 text-xs text-muted">
          {[
            { dot: "bg-emerald-400", text: "No credit card" },
            { dot: "bg-sky-400",     text: "30+ languages" },
            { dot: "bg-cyan-400",    text: "SOC 2 ready" },
          ].map(({ dot, text }) => (
            <span key={text} className="flex items-center gap-1.5">
              <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
              {text}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
