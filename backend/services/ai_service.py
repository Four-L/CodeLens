"""
services/ai_service.py
Tích hợp Gemini API (google-genai SDK mới) để phân tích code và đưa ra gợi ý refactoring.

Cài: pip install google-genai
"""

import os
import json
from typing import List, Dict, Any

try:
    from google import genai
    GEMINI_AVAILABLE = True
except ImportError:
    GEMINI_AVAILABLE = False


GEMINI_MODEL = "gemini-2.0-flash"


def analyze_with_ai(
    code: str,
    filename: str,
    metrics: Dict[str, Any],
    issues: List[Dict],
) -> List[Dict]:
    """
    Gọi Gemini API để:
    1. Phát hiện bug tiềm ẩn
    2. Đưa ra gợi ý refactoring cụ thể
    3. Ước tính impact

    Trả về list AISuggestion dict.
    """
    api_key = os.getenv("GEMINI_API_KEY")

    if not GEMINI_AVAILABLE or not api_key:
        return _mock_suggestions(filename)

    client = genai.Client(api_key=api_key)

    # Chuẩn bị prompt với đầy đủ context
    issues_summary = "\n".join(
        f"- Line {i['line']}: [{i['severity'].upper()}] {i['type']} — {i['message']}"
        for i in issues[:10]  # giới hạn 10 issues để không vượt context
    )

    prompt = f"""Bạn là chuyên gia phân tích chất lượng code. Hãy phân tích đoạn code sau và đưa ra các gợi ý cải thiện cụ thể.

**File:** {filename}
**Các chỉ số đã tính:**
- Maintainability Index: {metrics.get('maintainability_index', 'N/A')}
- Average Cyclomatic Complexity: {metrics.get('avg_complexity', 'N/A')}
- Code Duplication: {metrics.get('duplication_pct', 'N/A')}%
- Quality Score: {metrics.get('quality_score', 'N/A')}/100

**Các vấn đề đã phát hiện:**
{issues_summary if issues_summary else "Không có vấn đề nghiêm trọng."}

**Code cần phân tích:**
```
{code[:3000]}
```

Hãy trả về JSON array với tối đa 3 gợi ý quan trọng nhất. Mỗi gợi ý có format:
{{
  "file": "{filename}:LINE_NUMBER",
  "title": "Tiêu đề ngắn gọn (tiếng Anh, <10 từ)",
  "why": "Giải thích tại sao đây là vấn đề (1-2 câu tiếng Anh)",
  "fix": "Hướng dẫn sửa cụ thể (1-2 câu tiếng Anh)",
  "impact": "critical|high|medium|low"
}}

CHỈ trả về JSON array, không có text khác."""

    try:
        response = client.models.generate_content(
            model=GEMINI_MODEL,
            contents=prompt,
        )
        raw = response.text.strip()
        # Strip markdown code fences nếu có
        raw = raw.removeprefix("```json").removeprefix("```").removesuffix("```").strip()

        suggestions = json.loads(raw)
        return suggestions if isinstance(suggestions, list) else []

    except (json.JSONDecodeError, Exception) as e:
        print(f"[AI Service] Gemini Error: {e}")
        return _mock_suggestions(filename)


def _mock_suggestions(filename: str) -> List[Dict]:
    """Mock data khi chưa có API key."""
    return [
        {
            "file": f"{filename}:42",
            "title": "Extract pagination logic into a reusable hook",
            "why": "The function mixes data-fetching, validation, and UI state, making it untestable in isolation.",
            "fix": "Create a custom hook returning { data, page, setPage, isLoading } and consume it from the component.",
            "impact": "high",
        },
        {
            "file": f"{filename}:89",
            "title": "Replace localStorage with httpOnly cookies",
            "why": "Auth tokens in localStorage are vulnerable to XSS attacks — any injected script can steal them.",
            "fix": "Move token storage server-side: set Set-Cookie with HttpOnly; Secure; SameSite=Strict on login.",
            "impact": "critical",
        },
        {
            "file": f"{filename}:178",
            "title": "Use a Map to flatten the nested O(n²) loop",
            "why": "Nested iteration over the same array runs in O(n²). With 10k items this becomes ~100M operations.",
            "fix": "Build a Map<id, item> in one O(n) pass, then look up references in O(1) inside the second loop.",
            "impact": "medium",
        },
    ]
