// services/mockData.ts
// Dữ liệu mock — dùng khi backend chưa chạy (VITE_USE_MOCK=true)

import type { AnalysisResult } from "../types";

export const MOCK_RESULT: AnalysisResult = {
  quality_score: 78,
  reliability_grade: "A",
  security_grade: "B",
  maintainability_grade: "A",
  maintainability_index: 72.4,
  cyclomatic_complexity_avg: 9.4,
  complexity_details: [
    { function_name: "processOrder", complexity: 18, rank: "D", file: "api/orders.ts", line: 42 },
    { function_name: "validateUser", complexity: 12, rank: "C", file: "api/users.ts", line: 88 },
    { function_name: "calculateTotal", complexity: 7, rank: "B", file: "utils/cart.ts", line: 23 },
    { function_name: "renderDashboard", complexity: 5, rank: "A", file: "components/Dashboard.tsx", line: 10 },
  ],
  duplication_percentage: 8.3,
  duplication_by_module: [
    { module: "auth", value: 4 },
    { module: "ui", value: 12 },
    { module: "api", value: 6 },
    { module: "utils", value: 18 },
    { module: "hooks", value: 3 },
    { module: "lib", value: 9 },
  ],
  technical_debt: {
    total_days: 4.2,
    duplication_hours: 14,
    complexity_hours: 11,
    smell_hours: 8,
  },
  issues: [
    { file: "src/api/users.ts", line: 142, type: "Cognitive Complexity", severity: "high", message: "Function exceeds complexity threshold (24 > 15)" },
    { file: "src/components/Cart.tsx", line: 67, type: "Code Duplication", severity: "medium", message: "Duplicated block found in 3 files" },
    { file: "src/lib/format.ts", line: 23, type: "Unused Variable", severity: "low", message: "'temp' declared but never used" },
    { file: "src/hooks/useAuth.ts", line: 89, type: "Security", severity: "high", message: "Token stored in localStorage without encryption" },
    { file: "src/api/posts.ts", line: 51, type: "Type Safety", severity: "medium", message: "Implicit any in callback parameter" },
    { file: "src/utils/parser.ts", line: 178, type: "Performance", severity: "medium", message: "O(n²) loop on potentially large array" },
    { file: "src/components/Modal.tsx", line: 12, type: "Accessibility", severity: "low", message: "Missing aria-label on close button" },
  ],
  ai_suggestions: [
    {
      file: "src/api/users.ts:142",
      title: "Extract pagination logic into a hook",
      why: "The function mixes data-fetching, validation, and UI state, making it hard to test and reuse across views.",
      fix: "Create usePaginatedUsers() returning { data, page, setPage, isLoading } and call it from the component.",
      impact: "high",
    },
    {
      file: "src/hooks/useAuth.ts:89",
      title: "Replace localStorage with httpOnly cookies",
      why: "Auth tokens in localStorage are vulnerable to XSS. A single injected script can hijack the entire session.",
      fix: "Move token storage to your server: set Set-Cookie with HttpOnly; Secure; SameSite=Strict on login.",
      impact: "critical",
    },
    {
      file: "src/utils/parser.ts:178",
      title: "Use a Map to flatten the nested loop",
      why: "Nested iteration over the same array runs in O(n²). With 10k items this becomes ~100M ops.",
      fix: "Build a Map<id, item> in one pass, then look up references in O(1) inside the second loop.",
      impact: "medium",
    },
  ],
  trend: Array.from({ length: 14 }, (_, i) => ({
    day: `D${i + 1}`,
    complexity: +(8 + Math.sin(i / 2) * 3 + Math.random() * 2).toFixed(1),
    maintainability: +(70 + Math.cos(i / 3) * 5).toFixed(1),
  })),
  analyzed_at: new Date().toISOString(),
  commit: "d34ab12",
  branch: "main",
};
