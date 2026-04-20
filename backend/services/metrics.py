"""
services/metrics.py
Tính toán các chỉ số chất lượng: Cyclomatic Complexity, Maintainability Index,
Code Duplication, Code Smells.

Cài thư viện: pip install radon pylint
"""

import ast
import re
from difflib import SequenceMatcher
from typing import List, Dict, Any

try:
    from radon.complexity import cc_visit, cc_rank
    from radon.metrics import mi_visit, mi_rank
    RADON_AVAILABLE = True
except ImportError:
    RADON_AVAILABLE = False


# ── Cyclomatic Complexity ──────────────────────────────────────────────────────

def calculate_complexity(code: str, filename: str = "snippet.py") -> List[Dict]:
    """
    Dùng radon để tính Cyclomatic Complexity từng function/method.
    Trả về list dict với keys: function_name, complexity, rank, file, line.
    
    Thang điểm:
      1-5  → A (tốt)
      6-10 → B (trung bình)
      11-15 → C (cao)
      16+  → D/E/F (rất cao)
    """
    results = []

    if RADON_AVAILABLE:
        try:
            blocks = cc_visit(code)
            for block in blocks:
                results.append({
                    "function_name": block.name,
                    "complexity": block.complexity,
                    "rank": cc_rank(block.complexity),
                    "file": filename,
                    "line": block.lineno,
                })
        except Exception:
            pass
    else:
        # Fallback: đếm thủ công số nhánh điều kiện
        results = _manual_complexity(code, filename)

    return results


def _manual_complexity(code: str, filename: str) -> List[Dict]:
    """Tính complexity thủ công bằng AST khi radon không có."""
    try:
        tree = ast.parse(code)
    except SyntaxError:
        return []

    results = []
    keywords = (ast.If, ast.For, ast.While, ast.ExceptHandler,
                ast.With, ast.Assert, ast.comprehension)

    for node in ast.walk(tree):
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
            complexity = 1 + sum(
                1 for child in ast.walk(node)
                if isinstance(child, keywords)
            )
            results.append({
                "function_name": node.name,
                "complexity": complexity,
                "rank": _rank(complexity),
                "file": filename,
                "line": node.lineno,
            })

    return results


def _rank(c: int) -> str:
    if c <= 5:   return "A"
    if c <= 10:  return "B"
    if c <= 15:  return "C"
    if c <= 20:  return "D"
    if c <= 25:  return "E"
    return "F"


# ── Maintainability Index ──────────────────────────────────────────────────────

def calculate_maintainability(code: str) -> float:
    """
    Dùng radon mi_visit để tính Maintainability Index (0-100).
    >65 = tốt, 20-65 = trung bình, <20 = khó bảo trì.
    """
    if RADON_AVAILABLE:
        try:
            score = mi_visit(code, multi=True)
            return round(score, 2)
        except Exception:
            pass

    # Fallback đơn giản: tính từ độ dài + số comment
    lines = code.splitlines()
    total = max(len(lines), 1)
    comments = sum(1 for l in lines if l.strip().startswith("#"))
    ratio = comments / total
    # Đơn giản hoá: nhiều comment hơn → MI cao hơn
    return round(max(20, min(100, 50 + ratio * 100)), 2)


def maintainability_grade(mi: float) -> str:
    if mi >= 65: return "A"
    if mi >= 40: return "B"
    if mi >= 20: return "C"
    return "D"


# ── Code Duplication ───────────────────────────────────────────────────────────

def calculate_duplication(code: str, threshold: float = 0.8) -> Dict:
    """
    Phát hiện các đoạn code trùng lặp bằng difflib.SequenceMatcher.

    Dùng sliding window với stride=2 (overlap) để không bỏ sót các đoạn
    nằm ở biên block. Block size=4 dòng, stride=2.
    Trả về: { "percentage": float, "duplicate_blocks": int }
    """
    lines = [l for l in code.splitlines() if l.strip()]
    if len(lines) < 8:
        return {"percentage": 0.0, "duplicate_blocks": 0}

    block_size = 4
    stride = 2  # sliding window — overlap để không bỏ sót

    blocks = [
        "\n".join(lines[i:i + block_size])
        for i in range(0, len(lines) - block_size + 1, stride)
    ]

    duplicate_count = 0
    seen_pairs: set = set()

    for i in range(len(blocks)):
        for j in range(i + 1, len(blocks)):
            ratio = SequenceMatcher(None, blocks[i], blocks[j]).ratio()
            if ratio >= threshold:
                # Deduplicate: nếu block i đã match với j-1 thì không đếm thêm
                key = (i // 2, j // 2)
                if key not in seen_pairs:
                    seen_pairs.add(key)
                    duplicate_count += 1

    total_blocks = len(blocks)
    pct = (duplicate_count / max(total_blocks, 1)) * 100
    return {
        "percentage": round(min(pct, 100.0), 1),
        "duplicate_blocks": duplicate_count,
    }


# ── Code Smells ────────────────────────────────────────────────────────────────

def detect_code_smells(code: str, filename: str = "snippet.py") -> List[Dict]:
    """
    Phát hiện các code smell phổ biến bằng AST + regex.
    
    Trả về list issue dict: { file, line, type, severity, message }
    """
    smells = []

    try:
        tree = ast.parse(code)
    except SyntaxError as e:
        return [{"file": filename, "line": e.lineno or 1,
                 "type": "Syntax Error", "severity": "high",
                 "message": str(e)}]

    lines = code.splitlines()

    for node in ast.walk(tree):
        # Long Method: function > 30 dòng
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
            length = (node.end_lineno or node.lineno) - node.lineno
            if length > 30:
                smells.append({
                    "file": filename, "line": node.lineno,
                    "type": "Long Method", "severity": "medium",
                    "message": f"'{node.name}' has {length} lines (>30 recommended max)",
                })

            # Too many parameters
            if len(node.args.args) > 5:
                smells.append({
                    "file": filename, "line": node.lineno,
                    "type": "Too Many Parameters", "severity": "medium",
                    "message": f"'{node.name}' takes {len(node.args.args)} parameters (>5)",
                })

        # Large Class: class > 200 dòng
        if isinstance(node, ast.ClassDef):
            length = (node.end_lineno or node.lineno) - node.lineno
            if length > 200:
                smells.append({
                    "file": filename, "line": node.lineno,
                    "type": "Large Class", "severity": "high",
                    "message": f"Class '{node.name}' has {length} lines (>200)",
                })

    # Regex-based smells
    for i, line in enumerate(lines, 1):
        stripped = line.strip()

        # TODO/FIXME
        if re.search(r"\b(TODO|FIXME|HACK|XXX)\b", stripped, re.IGNORECASE):
            smells.append({
                "file": filename, "line": i,
                "type": "Tech Debt Marker", "severity": "low",
                "message": f"Found marker: {stripped[:60]}",
            })

        # Magic numbers (số cứng trong code)
        if re.search(r"(?<!['\"\w])\b\d{3,}\b(?!['\"\w])", stripped):
            if not stripped.startswith(("#", "\"", "'")):
                smells.append({
                    "file": filename, "line": i,
                    "type": "Magic Number", "severity": "low",
                    "message": "Hard-coded number detected — consider using a named constant",
                })

        # print() còn sót trong production code
        if re.match(r"^\s*print\s*\(", line) and "debug" not in line.lower():
            smells.append({
                "file": filename, "line": i,
                "type": "Debug Statement", "severity": "low",
                "message": "print() found — remove before production",
            })

    return smells


# ── Quality Score tổng hợp ─────────────────────────────────────────────────────

def compute_quality_score(
    mi: float,
    avg_complexity: float,
    duplication_pct: float,
    issue_count: int,
) -> int:
    """
    Công thức tính Quality Score (0-100):
      - 40% Maintainability Index
      - 30% Cyclomatic Complexity (thấp = tốt)
      - 20% Duplication (thấp = tốt)
      - 10% Số lượng issues
    """
    mi_score = min(mi, 100) * 0.40

    # Complexity: 1 = 100đ, 10 = 50đ, 20+ = 0đ
    c_score = max(0, 100 - (avg_complexity - 1) * 5) * 0.30

    # Duplication: 0% = 100đ, 20%+ = 0đ
    d_score = max(0, 100 - duplication_pct * 5) * 0.20

    # Issues: 0 = 100đ, 50+ = 0đ
    i_score = max(0, 100 - issue_count * 2) * 0.10

    total = mi_score + c_score + d_score + i_score
    return round(min(100, max(0, total)))
