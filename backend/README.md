# CodeLens — Backend

FastAPI backend cho AI Code Quality Dashboard.

## Cài đặt

```bash
cd backend
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

## Cấu hình

Tạo file `.env`:
```
ANTHROPIC_API_KEY=sk-ant-...
```

## Chạy

```bash
uvicorn main:app --reload --port 8000
```

API docs: http://localhost:8000/docs

## Endpoints

| Method | Path | Mô tả |
|--------|------|-------|
| POST | /api/analyze/code | Phân tích code paste |
| POST | /api/analyze/file | Upload & phân tích file |
| POST | /api/git/analyze | Phân tích Git repo |
| GET  | /health | Health check |

## Cấu trúc

```
backend/
├── main.py              ← FastAPI app
├── requirements.txt
├── api/
│   ├── analyze.py       ← /api/analyze endpoints
│   └── git.py           ← /api/git endpoints
├── services/
│   ├── metrics.py       ← Complexity, MI, Duplication, Smells
│   └── ai_service.py    ← Claude API integration
└── models/
    └── __init__.py      ← Pydantic schemas
```
