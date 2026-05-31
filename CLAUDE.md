# Project: Claude Workshop — 3D Printing Website

A landing page inspired by Printables.com, built as a proof-of-concept with a lean budget stack.

## Purpose

Build a visually engaging 3D printing community landing page where users can browse, upload, and discover 3D printable models. The MVP focuses on a compelling landing experience with model listings, search, and user collections — similar to Printables.com.

## Stack

| Layer | Technology | Notes |
|---|---|---|
| Backend / DB | [Supabase](https://supabase.com) | Postgres + Auth + Storage + Realtime, free tier |
| Backend API | Python (FastAPI) | Lightweight REST API layer over Supabase |
| Frontend | HTML + Tailwind CSS + Alpine.js | No build step needed for POC; keeps it simple |
| File Storage | Supabase Storage | 3D model files (.stl, .3mf) and preview images |
| Auth | Supabase Auth | Email/password + social login (Google) |
| Deployment | Vercel (frontend) + Railway (FastAPI) | Both have generous free tiers |
| MCP Service | Python MCP module (see folder structure) | Isolated service layer for Supabase interactions |

> **Budget note:** Supabase free tier gives 500 MB DB, 1 GB storage, 50k monthly active users. Railway free tier gives 500 hours/month. This stack runs at $0 for a POC.

## Folder Structure

```
claude-workshop/
├── frontend/               # Static HTML/Tailwind/Alpine.js pages
│   ├── index.html          # Landing page
│   ├── browse.html         # Model browser
│   ├── model.html          # Single model detail page
│   └── assets/
│       ├── css/
│       └── js/
├── api/                    # FastAPI backend
│   ├── main.py             # App entry point
│   ├── routers/            # Route handlers (models, users, search)
│   └── schemas/            # Pydantic models
├── mcp/                    # MCP service — isolated Supabase service module
│   ├── __init__.py
│   ├── client.py           # Supabase client singleton
│   ├── models.py           # Model CRUD operations
│   ├── users.py            # User profile operations
│   ├── storage.py          # File upload/download helpers
│   └── search.py           # Full-text search helpers
├── tests/                  # All tests live here
│   ├── test_mcp_models.py
│   ├── test_mcp_users.py
│   ├── test_mcp_storage.py
│   └── test_api_routes.py
├── docs/                   # Auto-generated + handwritten docs
│   └── api.md
├── .env.example            # Required env vars (copy to .env)
├── requirements.txt
├── CLAUDE.md
└── README.md
```

## Style Rules

- **Rule 1 — Friendly and attention-grabbing:** UI copy should be warm and maker-community focused (think "Your next build starts here"). Use bold color accents (orange is the Printables brand color — pick teal or purple to differentiate), large hero imagery, and micro-animations via Alpine.js transitions. Cards should show print thumbnails prominently with a hover lift effect.

- **Rule 2 — Folder-separated MCP service:** All Supabase interactions must go through the `mcp/` module only. The FastAPI routers in `api/` must never import `supabase` directly — they call functions from `mcp/` instead. This keeps the DB layer swappable and independently testable.

- **Rule 3 — Testing requirements:** Every function in `mcp/` must have a corresponding unit test in `tests/`. Use `pytest` with a Supabase test project (set via `.env.test`). API routes get integration tests using `httpx` + `TestClient`. Aim for ≥80% coverage on the `mcp/` module. Run `pytest --cov=mcp` to check.

## Key Commands

```bash
# Install dependencies
pip install -r requirements.txt

# Copy and fill in environment variables
cp .env.example .env

# run: Start the FastAPI dev server
uvicorn api.main:app --reload --port 8000

# Open the frontend (no build step needed)
# Just open frontend/index.html in a browser, or serve it with:
python -m http.server 3000 --directory frontend
```

```bash
# test: Run the full test suite with coverage
pytest tests/ --cov=mcp --cov-report=term-missing -v

# Run only MCP service unit tests
pytest tests/test_mcp_*.py -v

# Run only API integration tests
pytest tests/test_api_routes.py -v
```

## Important Notes

- **Module testing:** Each `mcp/` module should be tested in isolation using a dedicated Supabase test project. Set `SUPABASE_URL` and `SUPABASE_KEY` in `.env.test` pointing to a throwaway project so tests never touch production data. Run tests with `pytest --env-file=.env.test`.

- **Documentation:** Use [pdoc](https://pdoc.dev) to auto-generate API docs from docstrings: `pdoc mcp/ api/ -o docs/`. Write docstrings for every public function in `mcp/` using the Google style. For the frontend, maintain a `docs/components.md` describing each page's Alpine.js data model and Tailwind class conventions.

- **Environment variables required:**
  ```
  SUPABASE_URL=
  SUPABASE_ANON_KEY=
  SUPABASE_SERVICE_ROLE_KEY=
  DATABASE_URL=
  STORAGE_BUCKET_MODELS=printables-models
  ```

- **3D file handling:** Accept `.stl`, `.3mf`, `.obj` uploads. Store originals in Supabase Storage and generate a preview image server-side (use [trimesh](https://trimesh.org) + matplotlib for headless renders).
