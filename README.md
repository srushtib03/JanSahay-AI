# JANSAHAY AI

**JANSAHAY AI** is a multilingual, voice-first government scheme discovery and eligibility pre-screening platform built for citizens in Maharashtra and across India. It pairs a deterministic eligibility rule engine with a human-verified, `pgvector`-backed RAG layer so every answer is grounded in official government sources—without hallucinations or false eligibility confirmations.

---

## Core Architecture & Safety Principles

* **Deterministic Rule Engine First:** Eligibility is evaluated strictly by rule logic (`POTENTIAL_MATCH`, `NEEDS_INFORMATION`, `NOT_MATCHED`) before any LLM is called. Unverified schemes (`pending_review`) can never return `POTENTIAL_MATCH`.
* **Human-in-the-Loop Truth Layer:** Official `.gov.in` / `.nic.in` PDFs and webpages are ingested as `pending_review` and must be explicitly approved before they are embedded into `pgvector` and surfaced to citizens.
* **Grounded Multilingual Explanations:** Google Gemini explains only the structured rule results and approved evidence quotes in **Marathi, Hindi, or English**, with native-language fallbacks whenever evidence is still awaiting review.
* **No Assumed Citizen Facts:** Profile extraction only captures facts explicitly stated by the citizen and asks follow-up questions for missing criteria (e.g., cultivable land ownership for PM-KISAN).

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React, Vite, Voice Input/Output (Marathi, Hindi, English) |
| **Backend** | FastAPI, Python 3.12+, SQLAlchemy, Pydantic |
| **Database & Vector Store** | PostgreSQL 16 + `pgvector` (Dockerized) |
| **AI & Embeddings** | Google Gemini API (`gemini-2.5-flash` & `gemini-embedding-001`, 768-dim) |
| **Ingestion & Testing** | `pypdf`, `pytest`, `httpx` |

---

## Project Structure

```text
jansahay-ai/
├── backend/
│   ├── app/
│   │   ├── api/v1/          # Schemes, catalog, evidence & evaluation routes
│   │   ├── core/            # Config, database session, multilingual i18n fallbacks
│   │   ├── engine/          # Deterministic eligibility rule engine
│   │   ├── models/          # SQLAlchemy + pgvector models
│   │   ├── schemas/         # Shared Pydantic API contracts
│   │   ├── services/        # Gemini extraction/explanation & pgvector retrieval
│   │   └── main.py          # FastAPI entrypoint & /api/v1/chat
│   ├── scripts/
│   │   ├── seed_schemes.py              # Seed starter schemes & rules
│   │   ├── approve_starter_evidence.py  # Approve initial PM-KISAN facts
│   │   ├── embed_approved_evidence.py   # Backfill pgvector embeddings
│   │   ├── ingest_sources.py            # Official .gov.in PDF ingestion CLI
│   │   └── review_evidence.py           # Interactive human-in-the-loop approval CLI
│   ├── tests/               # Rule engine safety & multilingual API tests
│   └── docker-compose.yml   # PostgreSQL 16 + pgvector container
└── frontend/                # React + Voice citizen interface
```

---

## Quick Start

### 1. Backend Setup

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

Create `backend/.env`:
```env
DATABASE_URL=postgresql+psycopg://postgres:postgres@localhost:5432/jansahay
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash
CORS_ORIGINS=http://localhost:5173,http://localhost:3000
```

Start PostgreSQL (`pgvector`), seed the database, and launch the API:
```bash
docker compose up -d
python scripts/seed_schemes.py
python scripts/approve_starter_evidence.py
python scripts/embed_approved_evidence.py
uvicorn app.main:app --reload --port 8000
```

Swagger UI will be available at **`http://localhost:8000/docs`**.

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

---

## Key API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Database and service health check |
| `POST` | `/api/v1/chat` | Multilingual citizen query → profile extraction, rule evaluation, `pgvector` retrieval & grounded Gemini response |
| `GET` | `/api/v1/schemes` | List/filter schemes (`state`, `category`, `search`, `limit`, `offset`) |
| `GET` | `/api/v1/schemes/{scheme_id}` | Full scheme details and structured eligibility rules |
| `GET` | `/api/v1/schemes/{scheme_id}/evidence` | Approved evidence quotes with page numbers and official source URLs |
| `POST` | `/api/v1/schemes/evaluate` | Direct deterministic rule evaluation for a structured citizen profile |
| `GET` | `/api/v1/catalog/categories` | Available scheme categories |
| `GET` | `/api/v1/catalog/states` | Available states |

---

## Official PDF Ingestion & Review Workflow

1. **Preview candidate facts from an official `.gov.in` / `.nic.in` PDF:**
   ```bash
   python scripts/ingest_sources.py \
     --scheme pm-kisan \
     --url "[https://pmkisan.gov.in/Documents/RevisedPM-KISANOperationalGuidelines(English).pdf](https://pmkisan.gov.in/Documents/RevisedPM-KISANOperationalGuidelines(English).pdf)" \
     --title "PM-KISAN Operational Guidelines" \
     --insecure
   ```
2. **Save extracted facts to PostgreSQL as `pending_review`:** add `--apply` to the command above.
3. **Review, approve, and auto-embed into `pgvector`:**
   ```bash
   python scripts/review_evidence.py --scheme pm-kisan
   ```

---

## Running Tests

```bash
cd backend
PYTHONPATH=. pytest -v
```

---

## Disclaimer

JANSAHAY AI provides informational pre-screening based on verified official guidelines. Citizens should always confirm final eligibility and submit applications on the respective official government portals.
