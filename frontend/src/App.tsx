// App.tsx — root component, wires useAnalysis hook to all views
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Navbar } from "./components/landing/Navbar";
import { Hero } from "./components/landing/Hero";
import { AnalyzerInput, LoadingOverlay } from "./components/landing/AnalyzerInput";
import { FeaturesSection } from "./components/landing/FeaturesSection";
import { Dashboard } from "./components/dashboard/Dashboard";
import { useAnalysis } from "./hooks/useAnalysis";
import type { AppView } from "./types";

export default function App() {
  const [view, setView] = useState<AppView>("landing");

  const {
    result,
    isLoading,
    error,
    history,
    currentStep,
    runFromCode,
    runFromFile,
    runFromMock,
    reset,
    loadFromHistory,
    clearHistory,
  } = useAnalysis();

  // When analysis completes, switch to dashboard
  const handleResult = async (
    source: "paste" | "upload",
    payload: { code?: string; filename?: string; file?: File },
  ) => {
    setView("loading");
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (source === "paste" && payload.code) {
      await runFromCode(payload.code, payload.filename);
    } else if (source === "upload" && payload.file) {
      await runFromFile(payload.file);
    }
    setView(result ? "dashboard" : "landing");
  };

  // Watch result changes and push to dashboard
  const handleAnalyze = async (
    source: "paste" | "upload",
    payload: { code?: string; filename?: string; file?: File },
  ) => {
    setView("loading");
    window.scrollTo({ top: 0, behavior: "smooth" });

    if (source === "paste" && payload.code) {
      await runFromCode(payload.code, payload.filename);
    } else if (source === "upload" && payload.file) {
      await runFromFile(payload.file);
    } else {
      await runFromMock();
    }
    setView("dashboard");
  };

  const scrollToAnalyzer = () =>
    document.getElementById("analyzer")?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div className="min-h-screen bg-background text-foreground">
      <AnimatePresence mode="wait">
        {view === "dashboard" && result ? (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
          >
            <Dashboard
              data={result}
              history={history}
              onBack={() => { reset(); setView("landing"); }}
              onLoadHistory={(e) => { loadFromHistory(e); setView("dashboard"); }}
              onClearHistory={clearHistory}
            />
          </motion.div>
        ) : (
          <motion.div
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            <Navbar />
            <Hero onAnalyze={scrollToAnalyzer} />
            <AnalyzerInput onAnalyze={handleAnalyze} error={error} />
            <FeaturesSection />
            <footer className="border-t border-white/[0.06] px-6 py-10 text-center text-xs text-muted">
              © 2026 CodeLens · Built for developers who care about quality
            </footer>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {view === "loading" && <LoadingOverlay step={currentStep} />}
      </AnimatePresence>
    </div>
  );
}
