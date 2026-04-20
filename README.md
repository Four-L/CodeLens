# CodeLens — AI Code Quality Dashboard

> P4: AI-based Code Quality Measurement Dashboard  
> Stack: **Python FastAPI** (backend) + **React + Vite + Tailwind** (frontend)

---

## Cấu trúc project

```
codelens/
├── backend/                   ← FastAPI + Python
│   ├── main.py
│   ├── requirements.txt
│   ├── .env.example
│   ├── api/
│   │   ├── analyze.py         ← POST /api/analyze/code & /file
│   │   └── git.py             ← POST /api/git/analyze
│   ├── services/
│   │   ├── metrics.py         ← Complexity, MI, Duplication, Code Smells
│   │   └── ai_service.py      ← Claude API (Anthropic)
│   └── models/
│       └── __init__.py        ← Pydantic schemas
│
└── frontend/                  ← React 19 + Vite + Tailwind
    ├── index.html
    ├── vite.config.ts
    ├── tailwind.config.js
    ├── .env.example
    └── src/
        ├── App.tsx             ← Root, quản lý view state
        ├── main.tsx
        ├── types/index.ts      ← TypeScript interfaces
        ├── services/
        │   ├── api.ts          ← axios → backend
        │   └── mockData.ts     ← mock data khi chưa có backend
        ├── lib/utils.ts        ← cn(), color helpers
        ├── styles/globals.css
        └── components/
            ├── landing/
            │   ├── Navbar.tsx
            │   ├── Hero.tsx
            │   ├── AnalyzerInput.tsx   ← paste / upload / github tabs
            │   └── FeaturesSection.tsx
            └── dashboard/
                ├── Dashboard.tsx       ← layout tổng
                ├── Sidebar.tsx
                ├── MetricCards.tsx     ← quality score, debt, MI radial
                ├── Charts.tsx          ← complexity trend + duplication bar
                ├── IssuesTable.tsx     ← bảng issues + filter
                └── AISuggestions.tsx   ← AI suggestion cards
```

---

## Cài đặt & chạy

### 1. Backend

```bash
cd backend

# Tạo virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Cài dependencies
pip install -r requirements.txt

# Cấu hình
cp .env.example .env
# Mở .env và điền ANTHROPIC_API_KEY

# Chạy
uvicorn main:app --reload --port 8000
```

API docs tự động: http://localhost:8000/docs

### 2. Frontend

```bash
cd frontend

# Cài dependencies
npm install

# Cấu hình
cp .env.example .env.local
# Mặc định VITE_API_URL=http://localhost:8000

# Chạy dev server
npm run dev
```

Mở http://localhost:5173

### Mock mode (không cần backend)

```bash
# frontend/.env.local
VITE_USE_MOCK=true

npm run dev
```

---

## API Endpoints

| Method | Path | Body | Mô tả |
|--------|------|------|-------|
| `GET`  | `/health` | — | Health check |
| `POST` | `/api/analyze/code` | `{ code, filename, language }` | Phân tích code paste |
| `POST` | `/api/analyze/file` | `multipart/form-data` file | Upload & phân tích file |
| `POST` | `/api/git/analyze` | `{ repo_url, branch }` | Phân tích Git repo |

---

## Kế hoạch theo tuần

| Tuần | Việc cần làm |
|------|-------------|
| **3** | ✅ `services/metrics.py` — Complexity, MI, Duplication, Smells |
| **4** | ✅ `services/ai_service.py` — Tích hợp Claude API |
| **5** | 🔧 `api/git.py` — Clone repo thật + giao diện Git tab |

---

## Thêm tính năng mới

### Thêm metric mới
1. Viết hàm trong `backend/services/metrics.py`
2. Gọi trong `backend/api/analyze.py` → `_run_full_analysis()`
3. Thêm field vào `backend/models/__init__.py`
4. Thêm type vào `frontend/src/types/index.ts`
5. Hiển thị trong component phù hợp

### Thêm chart mới
1. Tạo component mới trong `frontend/src/components/dashboard/`
2. Import vào `Dashboard.tsx`

---

## Lưu ý cho nhóm

- **API key**: Không commit file `.env` lên Git — đã có trong `.gitignore`
- **Mock mode**: Dùng `VITE_USE_MOCK=true` khi demo mà không có server
- **CORS**: Backend đã cấu hình cho `localhost:5173` và `localhost:3000`
- **AI fallback**: Nếu không có API key, `ai_service.py` tự trả về mock suggestions
