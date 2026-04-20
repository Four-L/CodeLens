"""
api/analyze.py
Endpoints:
  POST /api/analyze/code   — phân tích code paste/upload
  POST /api/analyze/file   — upload file
"""

from fastapi import APIRouter, UploadFile, File, HTTPException
from datetime import datetime, timezone
import statistics

from models import AnalyzeCodeRequest, AnalysisResponse
from services.metrics import (
    calculate_complexity,
    calculate_maintainability,
    calculate_duplication,
    detect_code_smells,
    compute_quality_score,
    maintainability_grade,
    _rank,
)
from services.ai_service import analyze_with_ai

router = APIRouter()


def _run_full_analysis(code: str, filename: str) -> dict:
    """Pipeline phân tích đầy đủ — dùng chung cho cả paste và upload."""

    # 1. Complexity
    complexity_details = calculate_complexity(code, filename)
    complexities = [c["complexity"] for c in complexity_details]
    avg_complexity = round(statistics.mean(complexities), 1) if complexities else 1.0

    # 2. Maintainability
    mi = calculate_maintainability(code)
    mi_grade = maintainability_grade(mi)

    # 3. Duplication
    dup = calculate_duplication(code)
    dup_pct = dup["percentage"]

    # 4. Code smells / issues
    issues = detect_code_smells(code, filename)

    # 5. Quality score
    quality_score = compute_quality_score(mi, avg_complexity, dup_pct, len(issues))

    # Grades
    def score_to_grade(s: float) -> str:
        if s >= 80: return "A"
        if s >= 60: return "B"
        if s >= 40: return "C"
        return "D"

    # 6. Technical debt
    dup_hours = round(dup_pct * 0.5, 1)
    complexity_hours = round(sum(max(0, c - 10) * 0.25 for c in complexities), 1)
    smell_hours = round(len(issues) * 0.2, 1)
    total_hours = dup_hours + complexity_hours + smell_hours
    total_days = round(total_hours / 8, 1)

    # 7. Duplication by module (mock per-module khi chỉ có 1 file)
    modules = ["auth", "ui", "api", "utils", "hooks", "lib"]
    import random, math
    random.seed(len(code))
    dup_by_module = [
        {"module": m, "value": round(random.uniform(2, 20), 1)}
        for m in modules
    ]

    # 8. Trend (14 ngày — mock dữ liệu lịch sử, thay bằng DB sau)
    import math
    trend = [
        {
            "day": f"D{i+1}",
            "complexity": round(avg_complexity + math.sin(i / 2) * 1.5 + (i % 3) * 0.2, 1),
            "maintainability": round(mi - i * 0.3 + math.cos(i) * 2, 1),
        }
        for i in range(14)
    ]

    # 9. AI suggestions (gọi Claude API)
    metrics_ctx = {
        "maintainability_index": mi,
        "avg_complexity": avg_complexity,
        "duplication_pct": dup_pct,
        "quality_score": quality_score,
    }
    ai_suggestions = analyze_with_ai(code, filename, metrics_ctx, issues)

    return {
        "quality_score": quality_score,
        "reliability_grade": score_to_grade(quality_score * 0.9),
        "security_grade": score_to_grade(quality_score * 0.8),
        "maintainability_grade": mi_grade,
        "maintainability_index": mi,
        "cyclomatic_complexity_avg": avg_complexity,
        "complexity_details": complexity_details,
        "duplication_percentage": dup_pct,
        "duplication_by_module": dup_by_module,
        "technical_debt": {
            "total_days": total_days,
            "duplication_hours": dup_hours,
            "complexity_hours": complexity_hours,
            "smell_hours": smell_hours,
        },
        "issues": issues,
        "ai_suggestions": ai_suggestions,
        "trend": trend,
        "analyzed_at": datetime.now(timezone.utc).isoformat(),
    }


@router.post("/code")
def analyze_code(body: AnalyzeCodeRequest):
    """Phân tích code được paste trực tiếp."""
    if not body.code.strip():
        raise HTTPException(status_code=400, detail="Code cannot be empty")
    if len(body.code) > 100_000:
        raise HTTPException(status_code=413, detail="Code too large (max 100KB)")

    result = _run_full_analysis(body.code, body.filename or "snippet.py")
    return result


@router.post("/file")
async def analyze_file(file: UploadFile = File(...)):
    """Upload và phân tích file mã nguồn."""
    allowed_extensions = {".py", ".js", ".ts", ".tsx", ".jsx", ".java", ".go", ".rs", ".rb", ".cpp", ".c"}
    import os
    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in allowed_extensions:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type '{ext}'. Supported: {', '.join(allowed_extensions)}"
        )

    content = await file.read()
    try:
        code = content.decode("utf-8")
    except UnicodeDecodeError:
        raise HTTPException(status_code=400, detail="File must be UTF-8 encoded")

    result = _run_full_analysis(code, file.filename or "uploaded_file")
    return result
