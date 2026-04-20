# CodeLens Architecture & Project Documentation

## Project Overview

**CodeLens** là một Dashboard phân tích chất lượng code AI-powered, gồm Backend FastAPI và Frontend React+TypeScript.

- **Backend**: Tính toán metrics (complexity, maintainability, duplication), phát hiện code smells, tích hợp Gemini AI
- **Frontend**: Dashboard trực quan, tương tác API backend, hiển thị metrics và gợi ý tối ưu hóa

---

## 📁 Project Structure

```
codelens/
├── backend/                    # FastAPI backend (Python 3.12)
│   ├── main.py                # FastAPI app entry point
│   ├── requirements.txt         # Python dependencies
│   ├── README.md
│   ├── api/
│   │   ├── __init__.py
│   │   ├── analyze.py          # POST /api/analyze/code, /api/analyze/file
│   │   └── git.py              # POST /api/git/analyze
│   ├── models/
│   │   └── __init__.py         # Pydantic models (AnalyzeCodeRequest, etc.)
│   ├── services/
│   │   ├── __init__.py
│   │   ├── ai_service.py       # Gemini API integration
│   │   ├── git_service.py      # Git repo cloning & analysis
│   │   └── metrics.py          # Complexity, maintainability, duplication, code smells
│   └── tests/
│       ├── __init__.py
│       ├── test_api.py         # Unit tests for API endpoints
│       └── test_metrics.py     # Unit tests for metrics calculations
│
├── frontend/                   # React+TypeScript frontend (Vite)
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── public/
│   └── src/
│       ├── main.tsx            # React entry point
│       ├── App.tsx             # Root component (routing: landing ↔ dashboard)
│       ├── components/
│       │   ├── landing/        # Landing page components
│       │   │   ├── Navbar.tsx
│       │   │   ├── Hero.tsx
│       │   │   ├── AnalyzerInput.tsx
│       │   │   └── FeaturesSection.tsx
│       │   └── dashboard/      # Dashboard components
│       │       ├── Dashboard.tsx
│       │       ├── MetricCards.tsx
│       │       ├── Charts.tsx
│       │       ├── ComplexityDetail.tsx
│       │       ├── IssuesTable.tsx
│       │       ├── AISuggestions.tsx
│       │       ├── HistoryView.tsx
│       │       └── Sidebar.tsx
│       ├── hooks/
│       │   └── useAnalysis.ts  # Analysis state management
│       ├── services/
│       │   ├── api.ts          # Axios client + API calls
│       │   └── mockData.ts     # Mock response for testing
│       ├── lib/
│       │   └── utils.ts        # Utility functions
│       ├── styles/
│       │   └── globals.css     # Tailwind + custom styles
│       └── types/
│           └── index.ts        # TypeScript type definitions
│
├── docker-compose.yml          # (REMOVED ❌)
├── README.md
└── ARCHITECTURE.md             # This file
```

---

## 🔧 Backend

### Dependencies (requirements.txt)

| Package               | Version   | Purpose                                      |
| --------------------- | --------- | -------------------------------------------- |
| `fastapi`             | >=0.115.0 | Web framework                                |
| `uvicorn[standard]`   | >=0.30.6  | ASGI server                                  |
| `pydantic`            | >=2.10.0  | Data validation                              |
| `python-multipart`    | >=0.0.12  | Form data parsing                            |
| `radon`               | 6.0.1     | Cyclomatic complexity, maintainability index |
| `google-generativeai` | >=0.8.3   | Gemini API client                            |
| `gitpython`           | >=3.1.43  | Git repo cloning                             |
| `pylint`              | >=3.3.1   | Code style analysis                          |
| `httpx`               | >=0.27.2  | Async HTTP client                            |
| `python-dotenv`       | >=1.0.0   | Environment variables (.env)                 |

### API Endpoints

#### `POST /api/analyze/code`

Phân tích code dán trực tiếp.

**Request:**

```json
{
  "code": "def hello(): pass",
  "filename": "example.py",
  "language": "python"
}
```

**Response:** `AnalysisResult` (xem types)

---

#### `POST /api/analyze/file`

Upload file để phân tích.

**Request:** multipart form-data (file)

**Response:** `AnalysisResult`

---

#### `POST /api/git/analyze`

Clone Git repo và phân tích. (**TODO: Tuần 5**)

**Request:**

```json
{
  "repo_url": "https://github.com/...",
  "branch": "main"
}
```

**Response:** Status queued

---

#### `GET /`

Health check API.

**Response:** `{"status": "ok", "service": "CodeLens API v1.0"}`

---

#### `GET /health`

Health check endpoint.

**Response:** `{"status": "healthy"}`

---

### Core Services

#### **api/analyze.py**

**Chức năng:** Xử lý endpoints phân tích code

**Hàm chính:**

- `_run_full_analysis(code: str, filename: str) → dict`
  - Pipeline phân tích đầy đủ: complexity, maintainability, duplication, code smells, AI suggestions
  - Trả về tất cả metrics, issues, trends
  - **Thang điểm:**
    - Quality Score: 0-100
    - Grades: A (≥80), B (60-79), C (40-59), D (<40)

**Routers:**

- `POST /api/analyze/code` — `_run_full_analysis` + save history
- `POST /api/analyze/file` — Upload + `_run_full_analysis`

---

#### **services/metrics.py**

**Chức năng:** Tính toán tất cả metrics chất lượng code

**Hàm chính:**

1. **`calculate_complexity(code: str, filename: str) → List[Dict]`**
   - Dùng `radon.cc_visit()` tính Cyclomatic Complexity từng function
   - Trả về: `[{function_name, complexity, rank, file, line}, ...]`
   - **Bảng xếp hạng (cc_rank):**
     - A: 1-5 (tốt)
     - B: 6-10 (trung bình)
     - C: 11-15 (cao)
     - D/E/F: 16+ (rất cao)

2. **`calculate_maintainability(code: str) → float`**
   - Dùng `radon.mi_visit()` tính Maintainability Index (0-100)
   - Fallback: tính từ số dòng + comments
   - **Grading (maintainability_grade):**
     - A: ≥65
     - B: 40-64
     - C: 20-39
     - D: <20

3. **`calculate_duplication(code: str, threshold: float = 0.8) → Dict`**
   - Dùng `difflib.SequenceMatcher` tìm block code trùng lặp
   - Sliding window (block=4 dòng, stride=2)
   - Trả về: `{percentage, duplicate_blocks}`

4. **`detect_code_smells(code: str, filename: str) → List[Dict]`**
   - AST parsing → phát hiện:
     - Long Method (>30 dòng)
     - Too many parameters (>5)
     - Syntax errors
     - Magic numbers
     - Deeply nested code
   - Trả về: `[{file, line, type, severity, message}, ...]`

5. **`compute_quality_score(mi: float, avg_complexity: float, dup_pct: float, issue_count: int) → float`**
   - Công thức: `(1 - (dup_pct / 100) * 0.3) * (100 - avg_complexity * 5) * (mi / 100) * max(1 - issue_count / 50, 0.5)`
   - Trả về: 0-100

6. **`_rank(complexity: int) → str`**
   - Helper: convert complexity number → grade (A-F)

---

#### **services/ai_service.py**

**Chức năng:** Tích hợp Gemini 2.0 Flash API

**Hàm chính:**

- **`analyze_with_ai(code: str, filename: str, metrics: Dict, issues: List) → List[Dict]`**
  - Gọi Gemini API với prompt chi tiết (code + metrics + issues)
  - Returns: `[{file, title, why, fix, impact}, ...]` (max 3 suggestions)
  - **Impact levels:** critical, high, medium, low
  - Fallback: mock suggestions nếu không có API key

- **`_mock_suggestions(filename: str) → List[Dict]`**
  - Mock data 3 gợi ý tiêu biểu khi API không available
  - Dùng cho testing/demo

---

#### **services/git_service.py**

**Chức năng:** Clone Git repo và phân tích. (**TODO: Tuần 5**)

**Hàm chính:**

- **`clone_and_scan(repo_url: str, branch: str = "main", depth: int = 1) → Dict`**
  - Clone shallow (depth=1) vào temp dir
  - Thu thập Python/JS/TS files
  - Aggregate metrics từ tất cả files
  - Trả về: `AnalysisResult` schema

- **`_collect_files(dir: str) → List[Tuple[str, str]]`**
  - Đệ quy tìm `.py`, `.js`, `.ts`, `.tsx`, `.jsx` files
  - Skip: `node_modules`, `.git`, `__pycache__`, `dist`, etc.
  - Max: 200 files, 200KB per file

---

#### **models/**init**.py**

**Pydantic Models:**

```python
class AnalyzeCodeRequest(BaseModel):
    code: str
    filename: str = "snippet.py"
    language: str = "python"

class GitRepoRequest(BaseModel):
    repo_url: str
    branch: str = "main"

class AnalysisResponse(BaseModel):
    quality_score: float
    reliability_grade: str
    security_grade: str
    maintainability_grade: str
    maintainability_index: float
    cyclomatic_complexity_avg: float
    complexity_details: List[Dict]
    duplication_percentage: float
    duplication_by_module: List[Dict]
    technical_debt: Dict
    issues: List[Dict]
    ai_suggestions: List[Dict]
    trend: List[Dict]
    analyzed_at: str
    commit: Optional[str] = None
    branch: Optional[str] = None
```

---

### Running Backend

```bash
# 1. Install dependencies
cd backend
pip install -r requirements.txt

# 2. Create .env file
echo "GEMINI_API_KEY=your_key_here" > .env

# 3. Run dev server
uvicorn main:app --reload --port 8000
```

**API Docs:** http://localhost:8000/docs

---

## 🎨 Frontend

### Dependencies (package.json)

#### Runtime Dependencies

| Package                    | Version  | Purpose                                                                    |
| -------------------------- | -------- | -------------------------------------------------------------------------- |
| `react`                    | ^19.0.0  | UI framework                                                               |
| `react-dom`                | ^19.0.0  | React DOM renderer                                                         |
| `axios`                    | ^1.7.9   | HTTP client                                                                |
| `framer-motion`            | ^12.0.0  | Animation library                                                          |
| `recharts`                 | ^2.13.0  | React charting                                                             |
| `lucide-react`             | ^0.575.0 | Icon library                                                               |
| `tailwind-merge`           | ^3.0.0   | Tailwind utility merging                                                   |
| `clsx`                     | ^2.1.1   | Class name utility                                                         |
| `class-variance-authority` | ^0.7.1   | Component variant system                                                   |
| `@radix-ui/*`              | Latest   | Headless UI components (dialog, dropdown, select, tabs, tooltip, progress) |

#### Dev Dependencies

| Package                | Version  | Purpose               |
| ---------------------- | -------- | --------------------- |
| `typescript`           | ^5.7.2   | Type checker          |
| `vite`                 | ^6.0.5   | Build tool            |
| `@vitejs/plugin-react` | ^4.3.4   | Vite React plugin     |
| `tailwindcss`          | ^3.4.17  | Utility CSS framework |
| `autoprefixer`         | ^10.4.20 | CSS vendor prefixer   |
| `postcss`              | ^8.4.49  | CSS processor         |
| `eslint`               | Latest   | Code linter           |
| `vite-tsconfig-paths`  | ^5.1.4   | Path alias resolution |

---

### App Structure

#### **App.tsx** (Root Component)

**State:**

```typescript
const [view, setView] = useState<AppView>("landing"); // "landing" | "loading" | "dashboard"
```

**Hooks:**

- `useAnalysis()` — Manages analysis flow, history, current results

**Key Functions:**

- `handleAnalyze()` — When user submits code/file
- `handleResult()` — After analysis completes
- `scrollToAnalyzer()` — Scroll to input section

**Routes:**

- `view === "landing"` → Hero + Navbar + AnalyzerInput + Features
- `view === "loading"` → LoadingOverlay + steps animator
- `view === "dashboard"` → Full Dashboard with results

---

### Hooks

#### **hooks/useAnalysis.ts**

**State:**

```typescript
result: AnalysisResult | null        // Current analysis result
isLoading: boolean                   // Fetch in progress
error: string | null                 // Error message
history: AnalysisHistoryEntry[]      // Last 10 analyses
currentStep: string                  // Current animation step
```

**Functions:**

- **`runFromCode(code: string, filename?: string) → Promise<void>`**
  - Call `analyzeCode()` API
  - Animate steps: "Parsing AST tree…" → "Computing complexity…" → etc.
  - Save to history

- **`runFromFile(file: File) → Promise<void>`**
  - Call `analyzeFile()` API
  - Animate steps

- **`runFromMock() → Promise<void>`**
  - Return mock data (for demo)

- **`reset() → void`**
  - Clear result, error, set view to "landing"

- **`loadFromHistory(entry: AnalysisHistoryEntry) → void`**
  - Load previous analysis from history

- **`clearHistory() → void`**
  - Delete all history

**Helper:**

- `animateSteps(steps: string[])` — Show each step for 380ms

---

### Services

#### **services/api.ts**

**Axios Client Setup:**

```typescript
const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";
const client = axios.create({ baseURL, timeout: 60_000 });
```

**Functions:**

- **`analyzeCode(code: string, filename?: string, language?: string) → Promise<AnalysisResult>`**
  - `POST /api/analyze/code`
  - Returns: Full analysis result

- **`analyzeFile(file: File) → Promise<AnalysisResult>`**
  - `POST /api/analyze/file` (multipart)
  - Returns: Full analysis result

- **`analyzeRepo(repoUrl: string, branch?: string) → Promise<{status, message}>`**
  - `POST /api/git/analyze`
  - Returns: Status

- **`checkHealth() → Promise<boolean>`**
  - `GET /health`
  - Returns: Connection status

---

#### **services/mockData.ts**

**Export:**

- `MOCK_RESULT: AnalysisResult` — Sample analysis result for demo/testing

---

### Components

#### **Landing Page** (`components/landing/`)

**Navbar.tsx**

- Header with logo + navigation links
- Functions: N/A (presentation)

**Hero.tsx**

- Main banner with headline
- CTA: "Analyze Code"
- Functions: N/A

**AnalyzerInput.tsx**

- Tabs: "Paste Code" | "Upload File"
- Text input for code + language selector
- File dropzone
- "Analyze" button
- **Functions:**
  - `onChange()` — Update code input
  - `onDrop()` — Handle file drop
  - `onAnalyze()` — Submit to parent

**FeaturesSection.tsx**

- Showcase 6 features with icons
- Functions: N/A

---

#### **Dashboard** (`components/dashboard/`)

**Dashboard.tsx** (Main Container)

- Layout: Sidebar (left) + Content (right)
- Render child components based on active tab
- Tabs: Metrics, Complexity, Issues, AI, History
- **Functions:**
  - `handleTabChange()` — Switch between tabs

---

**MetricCards.tsx**

- Display 4 key metrics in card grid:
  - Quality Score (0-100 gauge)
  - Maintainability Index (0-100)
  - Avg Cyclomatic Complexity (number)
  - Code Duplication (%)
- **Functions:** N/A (display only)

---

**Charts.tsx**

- Recharts components:
  - Line chart: Complexity & Maintainability trend (14 days)
  - Bar chart: Duplication by module
  - Pie chart: Technical debt breakdown
- **Functions:** N/A

---

**ComplexityDetail.tsx**

- Table: Function name | Complexity | Rank | Line
- Sortable, filterable
- **Functions:**
  - `filterByRank()` — Filter A-F
  - `sortBy()` — Sort by complexity

---

**IssuesTable.tsx**

- Paginated table: File | Line | Type | Severity | Message
- Severity filter: All | High | Medium | Low
- Severity color badge
- **Functions:**
  - `handleSeverityFilter()` — Filter issues
  - `handlePagination()` — Next/prev page

---

**AISuggestions.tsx**

- Card list: Title | Why | Fix | Impact
- Impact badge (critical=red, high=orange, etc.)
- **Functions:** N/A

---

**HistoryView.tsx**

- List of previous analyses: Label | Date | Source
- Click to load, Trash to delete
- **Functions:**
  - `onLoadHistoryItem()` — Reload analysis
  - `onDeleteHistoryItem()` → Delete from history

---

**Sidebar.tsx**

- Tab navigation: Metrics | Complexity | Issues | AI | History
- Active indicator
- **Functions:**
  - `onTabChange()` — Update active tab

---

### Types

#### **types/index.ts**

```typescript
interface ComplexityResult {
  function_name: string;
  complexity: number;
  rank: string; // A-F
  file: string;
  line: number;
}

interface CodeIssue {
  file: string;
  line: number;
  type: string;
  severity: "high" | "medium" | "low";
  message: string;
  rule?: string;
}

interface AISuggestion {
  file: string;
  title: string;
  why: string;
  fix: string;
  impact: "critical" | "high" | "medium" | "low";
}

interface TechnicalDebt {
  total_days: number;
  duplication_hours: number;
  complexity_hours: number;
  smell_hours: number;
}

interface MetricsTrend {
  day: string;
  complexity: number;
  maintainability: number;
}

interface DuplicationEntry {
  module: string;
  value: number;
}

interface AnalysisResult {
  quality_score: number; // 0-100
  reliability_grade: string; // A-D
  security_grade: string; // A-D
  maintainability_grade: string; // A-D
  maintainability_index: number; // 0-100
  cyclomatic_complexity_avg: number;
  complexity_details: ComplexityResult[];
  duplication_percentage: number; // 0-100
  duplication_by_module: DuplicationEntry[];
  technical_debt: TechnicalDebt;
  issues: CodeIssue[];
  ai_suggestions: AISuggestion[];
  trend: MetricsTrend[];
  analyzed_at: string; // ISO timestamp
  commit?: string;
  branch?: string;
}

type AnalysisSource = "paste" | "upload" | "github";
type AppView = "landing" | "loading" | "dashboard";
type SeverityFilter = "all" | "high" | "medium" | "low";
```

---

### Styling

**styles/globals.css**

- Tailwind @imports
- Custom CSS variables (colors, sizing)
- Animation keyframes (fade, slide, spin)
- Component base styles

**tailwind.config.js**

- Custom color palette (background, foreground, accent, etc.)
- Shadow definitions
- Animation configs

---

### Running Frontend

```bash
# 1. Install dependencies
cd frontend
npm install

# 2. Create .env.local (optional)
echo "VITE_API_URL=http://localhost:8000" > .env.local

# 3. Run dev server
npm run dev
```

**Dev URL:** http://localhost:5173

**Build:** `npm run build` → `dist/` folder

---

## 🧪 Testing

### Backend Tests

**tests/test_api.py** — Test API endpoints

- `POST /api/analyze/code` response schema
- `POST /api/analyze/file` file upload
- Error handling

**tests/test_metrics.py** — Test metric calculations

- `calculate_complexity()` accuracy
- `calculate_maintainability()` grading
- `calculate_duplication()` detection
- `detect_code_smells()` various smells

Run:

```bash
cd backend
pytest tests/ -v
```

---

## 📡 API Flow

```
┌─────────────────┐
│   Frontend      │
│  (React/TS)     │
└────────┬────────┘
         │ POST /api/analyze/code {code, filename}
         ↓
┌──────────────────────────┐
│   Backend (FastAPI)      │
│ ├─ api/analyze.py        │ ← POST endpoint
│ └─ _run_full_analysis()  │
└────────┬─────────────────┘
         │
         ├→ metrics.calculate_complexity()
         ├→ metrics.calculate_maintainability()
         ├→ metrics.calculate_duplication()
         ├→ metrics.detect_code_smells()
         ├→ metrics.compute_quality_score()
         └→ ai_service.analyze_with_ai() → Gemini API
         │
         ↓ Return AnalysisResult
         │
┌────────┴────────┐
│   Frontend      │
│  Dashboard      │
│  (Display)      │
└─────────────────┘
```

---

## 🌍 Environment Variables

### Backend (.env)

```
GEMINI_API_KEY=sk-...          # Required for AI suggestions
```

### Frontend (.env.local)

```
VITE_API_URL=http://localhost:8000    # Backend API URL (default)
VITE_USE_MOCK=false                   # Use mock data (for demo)
```

---

## 🚀 Development Workflow

### Setup

```bash
# Backend
cd backend
pip install -r requirements.txt
echo "GEMINI_API_KEY=..." > .env
uvicorn main:app --reload --port 8000

# Frontend (new terminal)
cd frontend
npm install
npm run dev
```

### Development

- **Backend changes:** Auto-reload with uvicorn `--reload`
- **Frontend changes:** Auto-refresh with Vite HMR
- **API changes:** Test at http://localhost:8000/docs

### Build & Deploy

```bash
# Backend: Use standard Python deployment (Heroku, Railway, etc.)
# Frontend: Build → `npm run build` → Deploy dist/ folder
```

---

## 📊 Key Metrics Explained

### Quality Score (0-100)

```
score = (1 - dup_pct/100 * 0.3)
      × (100 - complexity * 5)
      × (MI / 100)
      × max(1 - issues/50, 0.5)
```

- Balances: Duplication, Complexity, Maintainability, Issues

### Maintainability Index (0-100)

- **≥65:** A (Good)
- **40-64:** B (Medium)
- **20-39:** C (Low)
- **<20:** D (Poor/Unmaintainable)

### Cyclomatic Complexity (per function)

- **1-5:** A (Simple)
- **6-10:** B (Moderate)
- **11-15:** C (High)
- **16+:** D/E/F (Very High - Refactor!)

### Technical Debt

```
Total Debt = Duplication Hours + Complexity Hours + Smell Hours
           = (dup% * 0.5) + (Σ max(complexity-10) * 0.25) + (issues * 0.2)
In Days: Total Debt / 8 hours
```

---

## 🗂️ File Dependencies Graph

```
main.py
├── api.analyze.py
│   └── services.metrics.py ──────┐
│   └── services.ai_service.py    │
├── api.git.py                    │
│   └── services.git_service.py───┤
├── models/__init__.py            │
└── CORSMiddleware                │
                                  │
Frontend (React)                  │
├── App.tsx                        │
│   └── useAnalysis.ts             ↓
│       └── services/api.ts ─→ axios → Backend
│           ├── analyzeCode()      ↓
│           ├── analyzeFile()    Metrics
│           └── checkHealth()
│
└── components/ ← consume AnalysisResult
    ├── landing/*
    └── dashboard/*
```

---

## 🔗 Integration Points

### External APIs

- **Gemini 2.0 Flash** (google-genai)
  - Endpoint: `models.generate_content()`
  - Input: Code snippet + metrics context
  - Output: JSON array of suggestions

### Database (Future)

- Currently: Mock trends (14-day historical data)
- TODO: Replace with PostgreSQL/MongoDB for persistence

### Git Integration (Future)

- Currently: Placeholder in `api/git.py`
- TODO: Implement `git_service.clone_and_scan()` in Week 5

---

## 📝 Notes for Developers

1. **Code Splitting:** Components are modular for easy testing
2. **Type Safety:** All types in `frontend/src/types/index.ts`, Pydantic models in backend
3. **Error Handling:** Fallbacks when API key missing (ai_service) or radon unavailable
4. **Performance:**
   - Frontend: Memoized components with React.memo()
   - Backend: Async operations where possible
5. **Testing:** Comprehensive tests for metrics calculation accuracy
6. **Extensibility:** Easy to add new metrics (plug into `_run_full_analysis()`)

---

## 📚 Additional Resources

- **FastAPI:** https://fastapi.tiangolo.com/
- **Radon:** https://github.com/rubik/radon
- **React 19:** https://react.dev/
- **Tailwind CSS:** https://tailwindcss.com/
- **Recharts:** https://recharts.org/
- **TypeScript:** https://www.typescriptlang.org/

---

**Last Updated:** April 2026
**Version:** 1.0.0
