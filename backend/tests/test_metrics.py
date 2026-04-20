"""
tests/test_metrics.py
Chạy: cd backend && python -m pytest tests/ -v
Cài:  pip install pytest
"""

import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

import pytest
from services.metrics import (
    calculate_complexity,
    calculate_maintainability,
    calculate_duplication,
    detect_code_smells,
    compute_quality_score,
    maintainability_grade,
    _rank,
)


# ── Fixtures ───────────────────────────────────────────────────────────────────

SIMPLE_CODE = """\
def add(a, b):
    return a + b

def subtract(a, b):
    return a - b
"""

COMPLEX_CODE = """\
def process_order(order, user, config, db, cache, logger):
    if order is None:
        return None
    if user is None:
        return None
    total = 0
    for item in order.items:
        if item.available:
            if item.discount > 0:
                total += item.price * (1 - item.discount)
            else:
                total += item.price
        elif item.backorder:
            if config.allow_backorder:
                total += item.price
            else:
                logger.warn('backorder not allowed')
    if total > 1000:
        if user.is_premium:
            total *= 0.9
        elif user.has_coupon:
            total -= 50
    return total
"""

DUPLICATE_CODE = """\
def process_a(items):
    result = []
    for item in items:
        if item > 0:
            result.append(item * 2)
    return result

def process_b(items):
    result = []
    for item in items:
        if item > 0:
            result.append(item * 2)
    return result
"""

SMELLY_CODE = """\
def do_everything(a, b, c, d, e, f):
    # TODO: refactor this
    x = 12345
    print(x)
    result = []
    for i in range(len(a)):
        for j in range(len(b)):
            for k in range(len(c)):
                result.append(a[i] + b[j] + c[k])
    return result
"""


# ── Tests: Cyclomatic Complexity ───────────────────────────────────────────────

class TestComplexity:
    def test_simple_functions_low_complexity(self):
        results = calculate_complexity(SIMPLE_CODE, "test.py")
        assert len(results) == 2
        for r in results:
            assert r["complexity"] == 1
            assert r["rank"] == "A"

    def test_complex_function_high_complexity(self):
        results = calculate_complexity(COMPLEX_CODE, "test.py")
        assert len(results) >= 1
        # process_order has many branches — should be > 5
        max_complexity = max(r["complexity"] for r in results)
        assert max_complexity > 5

    def test_result_has_required_fields(self):
        results = calculate_complexity(SIMPLE_CODE, "file.py")
        assert len(results) > 0
        for r in results:
            assert "function_name" in r
            assert "complexity" in r
            assert "rank" in r
            assert "file" in r
            assert "line" in r

    def test_filename_preserved(self):
        results = calculate_complexity(SIMPLE_CODE, "my_module.py")
        for r in results:
            assert r["file"] == "my_module.py"

    def test_empty_code_returns_empty(self):
        results = calculate_complexity("", "empty.py")
        assert results == []

    def test_rank_function(self):
        assert _rank(1)  == "A"
        assert _rank(5)  == "A"
        assert _rank(6)  == "B"
        assert _rank(10) == "B"
        assert _rank(11) == "C"
        assert _rank(15) == "C"
        assert _rank(16) == "D"
        assert _rank(21) == "E"
        assert _rank(26) == "F"


# ── Tests: Maintainability Index ───────────────────────────────────────────────

class TestMaintainability:
    def test_returns_float_in_range(self):
        mi = calculate_maintainability(SIMPLE_CODE)
        assert isinstance(mi, float)
        assert 0 <= mi <= 100

    def test_empty_code(self):
        mi = calculate_maintainability("")
        assert isinstance(mi, float)

    def test_grade_thresholds(self):
        assert maintainability_grade(65.0) == "A"
        assert maintainability_grade(80.0) == "A"
        assert maintainability_grade(50.0) == "B"
        assert maintainability_grade(40.0) == "B"
        assert maintainability_grade(30.0) == "C"
        assert maintainability_grade(10.0) == "D"

    def test_well_commented_code_higher_mi(self):
        commented = "\n".join(
            f"# comment {i}\nx = {i}" for i in range(20)
        )
        uncommented = "\n".join(f"x = {i}" for i in range(20))
        mi_with = calculate_maintainability(commented)
        mi_without = calculate_maintainability(uncommented)
        # Well-commented should score >= uncommented
        assert mi_with >= mi_without


# ── Tests: Code Duplication ────────────────────────────────────────────────────

class TestDuplication:
    def test_no_duplication_in_unique_code(self):
        result = calculate_duplication(SIMPLE_CODE)
        assert "percentage" in result
        assert "duplicate_blocks" in result
        assert result["percentage"] >= 0

    def test_detects_duplication_in_duplicate_code(self):
        result = calculate_duplication(DUPLICATE_CODE)
        # The two identical blocks should register
        assert result["duplicate_blocks"] >= 1

    def test_percentage_is_bounded(self):
        result = calculate_duplication(DUPLICATE_CODE)
        assert 0 <= result["percentage"] <= 100

    def test_short_code_returns_zero(self):
        result = calculate_duplication("x = 1\ny = 2")
        assert result["percentage"] == 0.0
        assert result["duplicate_blocks"] == 0


# ── Tests: Code Smells ────────────────────────────────────────────────────────

class TestCodeSmells:
    def test_detects_todo_comment(self):
        code = "x = 1\n# TODO: fix this\ny = 2\n"
        smells = detect_code_smells(code, "test.py")
        types = [s["type"] for s in smells]
        assert "Tech Debt Marker" in types

    def test_detects_print_statement(self):
        code = "def foo():\n    print('debug')\n    return 1\n"
        smells = detect_code_smells(code, "test.py")
        types = [s["type"] for s in smells]
        assert "Debug Statement" in types

    def test_detects_too_many_parameters(self):
        smells = detect_code_smells(SMELLY_CODE, "test.py")
        types = [s["type"] for s in smells]
        assert "Too Many Parameters" in types

    def test_detects_magic_number(self):
        code = "def calc():\n    return 12345 * 2\n"
        smells = detect_code_smells(code, "test.py")
        types = [s["type"] for s in smells]
        assert "Magic Number" in types

    def test_smell_has_required_fields(self):
        smells = detect_code_smells(SMELLY_CODE, "test.py")
        for s in smells:
            assert "file" in s
            assert "line" in s
            assert "type" in s
            assert "severity" in s
            assert "message" in s

    def test_severity_values_valid(self):
        smells = detect_code_smells(SMELLY_CODE, "test.py")
        valid = {"high", "medium", "low"}
        for s in smells:
            assert s["severity"] in valid

    def test_syntax_error_returns_issue(self):
        bad_code = "def foo(\n  x\n  return x"
        smells = detect_code_smells(bad_code, "bad.py")
        assert len(smells) >= 1
        assert smells[0]["type"] == "Syntax Error"

    def test_clean_code_minimal_smells(self):
        clean = '''\
def calculate_area(width: float, height: float) -> float:
    """Calculate rectangle area."""
    return width * height
'''
        smells = detect_code_smells(clean, "clean.py")
        # Clean code should have 0 or at most 1 minor smell
        high_sev = [s for s in smells if s["severity"] == "high"]
        assert len(high_sev) == 0


# ── Tests: Quality Score ──────────────────────────────────────────────────────

class TestQualityScore:
    def test_perfect_score(self):
        score = compute_quality_score(mi=100, avg_complexity=1, duplication_pct=0, issue_count=0)
        assert score == 100

    def test_worst_score(self):
        score = compute_quality_score(mi=0, avg_complexity=30, duplication_pct=100, issue_count=100)
        assert score == 0

    def test_score_in_range(self):
        for mi in [20, 50, 80]:
            for cc in [3, 8, 15]:
                for dup in [0, 10, 30]:
                    score = compute_quality_score(mi, cc, dup, 5)
                    assert 0 <= score <= 100, f"Out of range: mi={mi} cc={cc} dup={dup} → {score}"

    def test_higher_mi_gives_higher_score(self):
        low  = compute_quality_score(mi=30, avg_complexity=5, duplication_pct=5, issue_count=3)
        high = compute_quality_score(mi=90, avg_complexity=5, duplication_pct=5, issue_count=3)
        assert high > low

    def test_more_issues_lowers_score(self):
        few  = compute_quality_score(mi=70, avg_complexity=5, duplication_pct=5, issue_count=2)
        many = compute_quality_score(mi=70, avg_complexity=5, duplication_pct=5, issue_count=40)
        assert few > many


# ── Integration: full pipeline ────────────────────────────────────────────────

class TestFullPipeline:
    """End-to-end: run all metrics on the same code snippet."""

    def test_pipeline_on_complex_code(self):
        code = COMPLEX_CODE

        complexity_results = calculate_complexity(code, "order.py")
        assert len(complexity_results) > 0

        mi = calculate_maintainability(code)
        assert 0 <= mi <= 100

        dup = calculate_duplication(code)
        assert dup["percentage"] >= 0

        smells = detect_code_smells(code, "order.py")
        # complex code should have at least 1 smell (too many params)
        assert len(smells) >= 1

        avg_cc = sum(r["complexity"] for r in complexity_results) / len(complexity_results)
        score = compute_quality_score(mi, avg_cc, dup["percentage"], len(smells))
        assert 0 <= score <= 100

    def test_pipeline_on_simple_code(self):
        code = SIMPLE_CODE

        complexity_results = calculate_complexity(code, "simple.py")
        mi = calculate_maintainability(code)
        dup = calculate_duplication(code)
        smells = detect_code_smells(code, "simple.py")

        avg_cc = sum(r["complexity"] for r in complexity_results) / max(len(complexity_results), 1)
        score = compute_quality_score(mi, avg_cc, dup["percentage"], len(smells))

        # Simple clean code should score well
        assert score >= 40
