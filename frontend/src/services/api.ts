// services/api.ts
// Tất cả calls tới backend đi qua đây — dễ swap base URL sau này

import axios from "axios";
import type { AnalysisResult } from "../types";

const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

const client = axios.create({
  baseURL: BASE_URL,
  timeout: 60_000,
  headers: { "Content-Type": "application/json" },
});

// ── Analyze pasted code ──────────────────────────────────────────────────────

export async function analyzeCode(
  code: string,
  filename = "snippet.py",
  language = "python",
): Promise<AnalysisResult> {
  const { data } = await client.post<AnalysisResult>("/api/analyze/code", {
    code,
    filename,
    language,
  });
  return data;
}

// ── Analyze uploaded file ────────────────────────────────────────────────────

export async function analyzeFile(file: File): Promise<AnalysisResult> {
  const form = new FormData();
  form.append("file", file);
  const { data } = await client.post<AnalysisResult>("/api/analyze/file", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

// ── Analyze Git repo ─────────────────────────────────────────────────────────

export async function analyzeRepo(
  repoUrl: string,
  branch = "main",
): Promise<{ status: string; message: string }> {
  const { data } = await client.post("/api/git/analyze", {
    repo_url: repoUrl,
    branch,
  });
  return data;
}

// ── Health check ─────────────────────────────────────────────────────────────

export async function checkHealth(): Promise<boolean> {
  try {
    await client.get("/health");
    return true;
  } catch {
    return false;
  }
}
