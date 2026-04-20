"""
services/git_service.py
Clone Git repo và phân tích từng file Python/JS/TS.
Dùng trong Tuần 5 — tích hợp với api/git.py

Cài: pip install gitpython
"""

import os
import tempfile
import shutil
from pathlib import Path
from typing import List, Dict, Any, Optional

try:
    import git as gitlib
    GIT_AVAILABLE = True
except ImportError:
    GIT_AVAILABLE = False

from services.metrics import (
    calculate_complexity,
    calculate_maintainability,
    calculate_duplication,
    detect_code_smells,
    compute_quality_score,
)

# Extensions được phân tích
SUPPORTED_EXTENSIONS = {".py", ".js", ".ts", ".tsx", ".jsx"}

# Thư mục bỏ qua
SKIP_DIRS = {
    "node_modules", ".git", "dist", "build", ".next",
    "__pycache__", ".venv", "venv", "env", ".pytest_cache",
}

# Giới hạn bảo vệ
MAX_FILES   = 200   # file tối đa để phân tích
MAX_FILE_SIZE = 200_000  # 200KB per file


def clone_and_scan(
    repo_url: str,
    branch: str = "main",
    depth: int = 1,
) -> Dict[str, Any]:
    """
    Clone repo và chạy phân tích trên tất cả source files.

    Returns dict với cùng schema như _run_full_analysis() trong api/analyze.py
    """
    if not GIT_AVAILABLE:
        raise RuntimeError("gitpython not installed. Run: pip install gitpython")

    tmp_dir = tempfile.mkdtemp(prefix="codelens_")
    try:
        # 1. Clone (shallow để nhanh)
        repo = gitlib.Repo.clone_from(
            repo_url,
            tmp_dir,
            branch=branch,
            depth=depth,
            single_branch=True,
        )

        commit_sha = repo.head.commit.hexsha[:7]

        # 2. Thu thập files
        files = _collect_files(tmp_dir)
        if not files:
            return _empty_result(repo_url, branch, commit_sha)

        # 3. Phân tích từng file
        all_complexity  : List[Dict] = []
        all_issues      : List[Dict] = []
        all_mi_scores   : List[float] = []
        all_code_chunks : List[str] = []

        for fpath, rel_path in files[:MAX_FILES]:
            try:
                code = Path(fpath).read_text(encoding="utf-8", errors="ignore")
                if not code.strip():
                    continue

                all_code_chunks.append(code)
                all_mi_scores.append(calculate_maintainability(code))
                all_complexity.extend(calculate_complexity(code, rel_path))
                all_issues.extend(detect_code_smells(code, rel_path))

            except Exception:
                continue  # skip unreadable files

        # 4. Duplication — concatenate all code
        combined_code = "\n\n".join(all_code_chunks)
        dup = calculate_duplication(combined_code)

        # 5. Aggregate
        avg_mi = sum(all_mi_scores) / max(len(all_mi_scores), 1)
        complexities = [c["complexity"] for c in all_complexity]
        avg_cc = sum(complexities) / max(len(complexities), 1)

        quality_score = compute_quality_score(
            avg_mi, avg_cc, dup["percentage"], len(all_issues)
        )

        return {
            "quality_score": quality_score,
            "files_analyzed": len(files),
            "maintainability_index": round(avg_mi, 2),
            "cyclomatic_complexity_avg": round(avg_cc, 1),
            "complexity_details": all_complexity[:50],  # top 50
            "duplication_percentage": dup["percentage"],
            "issues": all_issues[:100],  # top 100 issues
            "branch": branch,
            "commit": commit_sha,
            "repo_url": repo_url,
        }

    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)


def _collect_files(root: str) -> List[tuple]:
    """Walk directory tree và thu thập (abs_path, rel_path) cho supported files."""
    collected = []
    root_path = Path(root)

    for fpath in root_path.rglob("*"):
        # Skip hidden files and ignored dirs
        parts = fpath.relative_to(root_path).parts
        if any(p in SKIP_DIRS or p.startswith(".") for p in parts):
            continue

        if fpath.suffix not in SUPPORTED_EXTENSIONS:
            continue

        if fpath.stat().st_size > MAX_FILE_SIZE:
            continue

        rel = str(fpath.relative_to(root_path))
        collected.append((str(fpath), rel))

    return sorted(collected)


def _empty_result(repo_url: str, branch: str, commit: str) -> Dict:
    return {
        "quality_score": 0,
        "files_analyzed": 0,
        "maintainability_index": 0.0,
        "cyclomatic_complexity_avg": 0.0,
        "complexity_details": [],
        "duplication_percentage": 0.0,
        "issues": [],
        "branch": branch,
        "commit": commit,
        "repo_url": repo_url,
        "warning": "No supported source files found in repository.",
    }
