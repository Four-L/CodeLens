"""
Pydantic models — request/response schemas dùng chung cho toàn bộ API.
"""

from pydantic import BaseModel
from typing import Optional, List


# ── Request models ─────────────────────────────────────────────────────────────

class AnalyzeCodeRequest(BaseModel):
    code: str
    filename: Optional[str] = "snippet.py"
    language: Optional[str] = "python"


class GitRepoRequest(BaseModel):
    repo_url: str
    branch: Optional[str] = "main"


# ── Sub-models ─────────────────────────────────────────────────────────────────

class ComplexityResult(BaseModel):
    function_name: str
    complexity: int
    rank: str          # A-F
    file: str
    line: int


class CodeIssue(BaseModel):
    file: str
    line: int
    type: str
    severity: str      # "high" | "medium" | "low"
    message: str
    rule: Optional[str] = None


class AISuggestion(BaseModel):
    file: str
    title: str
    why: str
    fix: str
    impact: str        # "critical" | "high" | "medium" | "low"


class TechnicalDebt(BaseModel):
    total_days: float
    duplication_hours: float
    complexity_hours: float
    smell_hours: float


class MetricsTrend(BaseModel):
    day: str
    complexity: float
    maintainability: float


class DuplicationEntry(BaseModel):
    module: str
    value: float       # percentage


# ── Response models ────────────────────────────────────────────────────────────

class AnalysisResponse(BaseModel):
    quality_score: int                      # 0-100
    reliability_grade: str                  # A-F
    security_grade: str
    maintainability_grade: str
    maintainability_index: float            # 0-100
    cyclomatic_complexity_avg: float
    complexity_details: List[ComplexityResult]
    duplication_percentage: float
    duplication_by_module: List[DuplicationEntry]
    technical_debt: TechnicalDebt
    issues: List[CodeIssue]
    ai_suggestions: List[AISuggestion]
    trend: List[MetricsTrend]
    analyzed_at: str
    commit: Optional[str] = None
    branch: Optional[str] = None
