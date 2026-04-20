"""
tests/test_api.py
Integration tests cho analysis pipeline.
Chạy: cd backend && python tests/test_api.py
"""

import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

# Mock fastapi và pydantic nếu chưa cài, để test chạy được
# mà không cần full server environment
import types

if "fastapi" not in sys.modules:
    fastapi_mock = types.ModuleType("fastapi")
    class _Router:
        def post(self, *a, **k):
            return lambda f: f
        def get(self, *a, **k):
            return lambda f: f
    fastapi_mock.APIRouter     = _Router
    fastapi_mock.UploadFile    = object
    fastapi_mock.File          = lambda *a, **k: None
    fastapi_mock.HTTPException = Exception
    sys.modules["fastapi"]     = fastapi_mock

if "pydantic" not in sys.modules:
    pydantic_mock = types.ModuleType("pydantic")
    class BaseModel:
        def __init__(self, **kw): [setattr(self, k, v) for k, v in kw.items()]
    pydantic_mock.BaseModel = BaseModel
    sys.modules["pydantic"] = pydantic_mock

# ── Chạy không cần pytest ──────────────────────────────────────────────────────
# Dùng TestClient từ httpx nếu có, hoặc simulate trực tiếp

SIMPLE_PY = """\
def greet(name: str) -> str:
    return f"Hello, {name}!"

def farewell(name: str) -> str:
    return f"Goodbye, {name}!"
"""

COMPLEX_PY = """\
def process(data, config, db, logger, cache, validator):
    if data is None:
        return None
    results = []
    for item in data:
        if item.get('active'):
            if item['value'] > 100:
                results.append(item['value'] * 1.1)
            elif item['value'] > 50:
                results.append(item['value'] * 1.05)
            else:
                results.append(item['value'])
        elif item.get('pending'):
            if config.get('allow_pending'):
                results.append(0)
    return results
"""


def run_pipeline(code: str, filename: str = "test.py"):
    """Import and run the full analysis pipeline directly."""
    from api.analyze import _run_full_analysis
    return _run_full_analysis(code, filename)


p, f = 0, 0

def check(name, cond, detail=""):
    global p, f
    if cond:
        print(f"  ✓ {name}")
        p += 1
    else:
        print(f"  ✗ FAIL: {name}  {detail}")
        f += 1


print("\n── Response schema ─────────────────────────────────────")

result = run_pipeline(SIMPLE_PY, "simple.py")

REQUIRED_KEYS = [
    "quality_score", "reliability_grade", "security_grade",
    "maintainability_grade", "maintainability_index",
    "cyclomatic_complexity_avg", "complexity_details",
    "duplication_percentage", "duplication_by_module",
    "technical_debt", "issues", "ai_suggestions",
    "trend", "analyzed_at",
]
for key in REQUIRED_KEYS:
    check(f"has field: {key}", key in result, f"keys={list(result.keys())}")

print("\n── Quality score constraints ────────────────────────────")
check("quality_score is int",      isinstance(result["quality_score"], int))
check("quality_score 0-100",       0 <= result["quality_score"] <= 100)
check("reliability_grade is str",  isinstance(result["reliability_grade"], str))
check("MI is float",               isinstance(result["maintainability_index"], float))
check("MI in 0-100",               0 <= result["maintainability_index"] <= 100)
check("avg_complexity ≥ 1",        result["cyclomatic_complexity_avg"] >= 1)

print("\n── Technical debt schema ────────────────────────────────")
debt = result["technical_debt"]
check("debt has total_days",        "total_days" in debt)
check("debt has duplication_hours", "duplication_hours" in debt)
check("debt has complexity_hours",  "complexity_hours" in debt)
check("debt has smell_hours",       "smell_hours" in debt)
check("total_days ≥ 0",            debt["total_days"] >= 0)

print("\n── Complexity details list ──────────────────────────────")
details = result["complexity_details"]
check("complexity_details is list", isinstance(details, list))
if details:
    first = details[0]
    check("detail has function_name", "function_name" in first)
    check("detail has complexity",    "complexity" in first)
    check("detail has rank",          "rank" in first)
    check("detail has file",          "file" in first)
    check("detail has line",          "line" in first)
    check("filename preserved",       first["file"] == "simple.py")

print("\n── Duplication by module ────────────────────────────────")
dup_modules = result["duplication_by_module"]
check("is list",             isinstance(dup_modules, list))
check("has 6 modules",       len(dup_modules) == 6)
if dup_modules:
    check("module has 'module'", "module" in dup_modules[0])
    check("module has 'value'",  "value" in dup_modules[0])
    check("all values ≥ 0",      all(m["value"] >= 0 for m in dup_modules))

print("\n── Trend data ───────────────────────────────────────────")
trend = result["trend"]
check("trend is list",          isinstance(trend, list))
check("14 trend entries",       len(trend) == 14)
if trend:
    check("trend has day",          "day" in trend[0])
    check("trend has complexity",   "complexity" in trend[0])
    check("trend has maintainability", "maintainability" in trend[0])

print("\n── Issues list ──────────────────────────────────────────")
issues = result["issues"]
check("issues is list", isinstance(issues, list))
if issues:
    issue = issues[0]
    check("issue has file",     "file" in issue)
    check("issue has line",     "line" in issue)
    check("issue has type",     "type" in issue)
    check("issue has severity", "severity" in issue)
    check("issue has message",  "message" in issue)
    valid_severities = {"high", "medium", "low"}
    check("valid severity",     all(i["severity"] in valid_severities for i in issues))

print("\n── AI suggestions (mock) ────────────────────────────────")
suggestions = result["ai_suggestions"]
check("suggestions is list", isinstance(suggestions, list))
if suggestions:
    s = suggestions[0]
    check("has file",   "file" in s)
    check("has title",  "title" in s)
    check("has why",    "why" in s)
    check("has fix",    "fix" in s)
    check("has impact", "impact" in s)
    valid_impacts = {"critical", "high", "medium", "low"}
    check("valid impact", all(x["impact"] in valid_impacts for x in suggestions))

print("\n── Complex code produces worse score ────────────────────")
result_simple  = run_pipeline(SIMPLE_PY,  "simple.py")
result_complex = run_pipeline(COMPLEX_PY, "complex.py")
check(
    "complex code ≤ simple code score",
    result_complex["quality_score"] <= result_simple["quality_score"],
    f"complex={result_complex['quality_score']} simple={result_simple['quality_score']}",
)
check(
    "complex has higher avg complexity",
    result_complex["cyclomatic_complexity_avg"] >= result_simple["cyclomatic_complexity_avg"],
    f"complex={result_complex['cyclomatic_complexity_avg']} simple={result_simple['cyclomatic_complexity_avg']}",
)

print("\n── Edge cases ───────────────────────────────────────────")
result_min = run_pipeline("x = 1\n", "minimal.py")
check("minimal code doesn't crash", isinstance(result_min["quality_score"], int))
check("minimal trend has 14 pts",   len(result_min["trend"]) == 14)

print(f"\n{'─'*52}")
print(f"  {p} passed, {f} failed  {'✅ ALL PASSED!' if f==0 else '❌ see above'}")


if __name__ == "__main__":
    pass  # tests run at import time above
