// types/index.ts — Shared TypeScript types khớp với backend Pydantic models

export interface ComplexityResult {
  function_name: string;
  complexity: number;
  rank: string;
  file: string;
  line: number;
}

export interface CodeIssue {
  file: string;
  line: number;
  type: string;
  severity: "high" | "medium" | "low";
  message: string;
  rule?: string;
}

export interface AISuggestion {
  file: string;
  title: string;
  why: string;
  fix: string;
  impact: "critical" | "high" | "medium" | "low";
}

export interface TechnicalDebt {
  total_days: number;
  duplication_hours: number;
  complexity_hours: number;
  smell_hours: number;
}

export interface MetricsTrend {
  day: string;
  complexity: number;
  maintainability: number;
}

export interface DuplicationEntry {
  module: string;
  value: number;
}

export interface AnalysisResult {
  quality_score: number;
  reliability_grade: string;
  security_grade: string;
  maintainability_grade: string;
  maintainability_index: number;
  cyclomatic_complexity_avg: number;
  complexity_details: ComplexityResult[];
  duplication_percentage: number;
  duplication_by_module: DuplicationEntry[];
  technical_debt: TechnicalDebt;
  issues: CodeIssue[];
  ai_suggestions: AISuggestion[];
  trend: MetricsTrend[];
  analyzed_at: string;
  commit?: string;
  branch?: string;
}

export type AnalysisSource = "paste" | "upload" | "github";
export type AppView = "landing" | "loading" | "dashboard";
export type SeverityFilter = "all" | "high" | "medium" | "low";
