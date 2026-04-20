"""
api/git.py
Endpoints:
  POST /api/git/analyze  — clone repo và phân tích
"""

from fastapi import APIRouter, HTTPException
from models import GitRepoRequest

router = APIRouter()


@router.post("/analyze")
def analyze_git_repo(body: GitRepoRequest):
    """
    Clone Git repo và chạy phân tích.
    TODO (Tuần 5): Implement gitpython clone + zip scan.
    """
    if not body.repo_url.startswith(("https://github.com", "https://gitlab.com")):
        raise HTTPException(status_code=400, detail="Only GitHub and GitLab repos are supported")

    # Placeholder — sẽ implement đầy đủ trong Tuần 5
    return {
        "status": "queued",
        "repo_url": body.repo_url,
        "branch": body.branch,
        "message": "Git analysis queued. This feature will be fully implemented in Week 5.",
    }
