// hooks/useAnalysis.ts
// Quản lý toàn bộ state của analysis flow: loading, error, result, history

import { useState, useCallback, useRef } from "react";
import { analyzeCode, analyzeFile } from "../services/api";
import { MOCK_RESULT } from "../services/mockData";
import type { AnalysisResult, AnalysisSource } from "../types";

export interface AnalysisHistoryEntry {
  id: string;
  label: string;
  source: AnalysisSource;
  result: AnalysisResult;
  analyzedAt: Date;
}

export interface UseAnalysisReturn {
  // State
  result: AnalysisResult | null;
  isLoading: boolean;
  error: string | null;
  history: AnalysisHistoryEntry[];
  currentStep: string;

  // Actions
  runFromCode: (code: string, filename?: string) => Promise<void>;
  runFromFile: (file: File) => Promise<void>;
  runFromMock: () => Promise<void>;
  reset: () => void;
  loadFromHistory: (entry: AnalysisHistoryEntry) => void;
  clearHistory: () => void;
}

const STEPS_CODE = [
  "Parsing AST tree…",
  "Computing cyclomatic complexity…",
  "Calculating maintainability index…",
  "Detecting code duplication…",
  "Scanning for code smells…",
  "Running AI analysis…",
  "Generating report…",
];

const useMock = import.meta.env.VITE_USE_MOCK === "true";

export function useAnalysis(): UseAnalysisReturn {
  const [result, setResult]       = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError]         = useState<string | null>(null);
  const [history, setHistory]     = useState<AnalysisHistoryEntry[]>([]);
  const [currentStep, setStep]    = useState("");
  const abortRef                  = useRef<AbortController | null>(null);

  // ── Step animator ───────────────────────────────────────────────────────────
  const animateSteps = useCallback(async (steps: string[]) => {
    for (const step of steps) {
      setStep(step);
      await sleep(380);
    }
  }, []);

  // ── Save to history ─────────────────────────────────────────────────────────
  const pushHistory = useCallback(
    (label: string, source: AnalysisSource, res: AnalysisResult) => {
      const entry: AnalysisHistoryEntry = {
        id:         `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        label,
        source,
        result:     res,
        analyzedAt: new Date(),
      };
      setHistory((prev) => [entry, ...prev].slice(0, 10)); // keep last 10
    },
    [],
  );

  // ── Core run helper ─────────────────────────────────────────────────────────
  const run = useCallback(
    async (
      label: string,
      source: AnalysisSource,
      fetcher: () => Promise<AnalysisResult>,
    ) => {
      // Cancel any in-flight request
      abortRef.current?.abort();
      abortRef.current = new AbortController();

      setIsLoading(true);
      setError(null);
      setResult(null);
      setStep(STEPS_CODE[0]);

      try {
        // Animate steps concurrently with the real fetch
        const [res] = await Promise.all([
          fetcher(),
          animateSteps(STEPS_CODE),
        ]);

        setResult(res);
        pushHistory(label, source, res);
      } catch (err: unknown) {
        if ((err as Error)?.name === "AbortError") return;
        const msg =
          err instanceof Error
            ? err.message
            : "Analysis failed — is the backend running?";
        setError(msg);
      } finally {
        setIsLoading(false);
        setStep("");
      }
    },
    [animateSteps, pushHistory],
  );

  // ── Public actions ──────────────────────────────────────────────────────────

  const runFromCode = useCallback(
    (code: string, filename = "snippet.py") => {
      if (useMock) {
        return run("snippet.py (mock)", "paste", mockFetch);
      }
      return run(filename, "paste", () => analyzeCode(code, filename));
    },
    [run],
  );

  const runFromFile = useCallback(
    (file: File) => {
      if (useMock) {
        return run(`${file.name} (mock)`, "upload", mockFetch);
      }
      return run(file.name, "upload", () => analyzeFile(file));
    },
    [run],
  );

  const runFromMock = useCallback(
    () => run("demo-project (mock)", "paste", mockFetch),
    [run],
  );

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setResult(null);
    setError(null);
    setIsLoading(false);
    setStep("");
  }, []);

  const loadFromHistory = useCallback((entry: AnalysisHistoryEntry) => {
    setResult(entry.result);
    setError(null);
  }, []);

  const clearHistory = useCallback(() => setHistory([]), []);

  return {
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
  };
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function sleep(ms: number) {
  return new Promise<void>((r) => setTimeout(r, ms));
}

async function mockFetch(): Promise<AnalysisResult> {
  await sleep(2600);
  return MOCK_RESULT;
}
