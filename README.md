# KhataGuard — Autonomous AI Invoice Auditor & GST ITC Shield

> **Rack It Up 2026 Submission** · Theme: **Local Business & Commerce**  
> Partner Tracks: **Best Use of Adaption AI** & **Best Build with OxCode**

India's **63M+ MSMEs** and **13M kirana stores** (FICCI / Ministry of MSME) operate on thin 8–12% retail margins while facing a **₹30 lakh crore credit gap** aggravated by blocked GST Input Tax Credit (ITC) and unverified distributor billing.

**KhataGuard** is an autonomous, 5-stage AI invoice auditor & continual vendor-memory system that ingests messy distributor invoices + Hinglish shopkeeper voice/text notes, verifies CBIC GSTIN Mod-36 checksums and HSN tax slabs deterministically (zero hallucination), detects silent wholesale rate creep and missing trade schemes via **Adaption AI Continual Context Memory**, and generates 1-click Hinglish WhatsApp Debit Notes + GSTR-2B reconciliation CSVs in under 1 second.

---

## Live Links & Demo

| Resource | Link |
|---|---|
| **Live Deployed App** | https://khataguard.onrender.com |
| **Public GitHub Repo** | https://github.com/imVedantXD/khataguard |
| **Demo Video (2m 12s)** | https://drive.google.com/file/d/17bjbzUkfwPwP0bNJjv1T6rjj-GNiADoh/view?usp=sharing |
| **Pitch Deck (Official Template)** | `KhataGuard_RackItUp_2026_Submission.pptx` |
| **Team** | **Infinite Innovators** — Vedant Pandey (Leader) & Siddhant Pandey |

### ⚡ 15-Second Judge Demo Mode (No Signup Required)
1. Open the live app.
2. Click **`⚡ Instant Judge Demo`** in the top navigation bar.
3. Watch the 5-stage **Adaption Engine** stream live SSE telemetry (`Ingest → CBIC GSTIN Mod-36 → Adaption Memory → Scoring → Autonomous Dispatch`) on a realistic Delhi Kirana bill (`Sharma FMCG Distributors`).
4. In ~850 ms, KhataGuard flags **₹4,460** in leakage (invalid GSTIN Mod-36 blocking ₹2,602 ITC, 18% GST overcharged on 5% HSN 1101 Atta, +5.9% silent rate creep vs vendor memory, and 2 missing Maggi scheme units).
5. Click **`Teach Adaption Memory`** (`Accept New Rate` or `Lock Contract`), **`WhatsApp Hinglish Debit Note`**, **`Log Recovery Ticket`**, or **`Export GSTR-2B CSV`** to verify end-to-end persistence.

---

## System Architecture

```
┌────────────────────────────────────────────────────────────────────────────┐
│                   FRONTEND · React 19 + Vite + Tailwind v4                 │
│  [⚡ Instant Judge Demo] [Bento KPI Strip] [Audit Studio] [Memory Trainer] │
│  [Collapsible "Under the Hood · Adaption Engine" Live SSE Telemetry Panel] │
└──────────────────────────────┬─────────────────────────────────────────────┘
                               │ REST + Server-Sent Events (SSE)
                               ▼
┌────────────────────────────────────────────────────────────────────────────┐
│               BACKEND · Node.js 22 + Express 5 + Rate Limiter              │
│                                                                            │
│  Stage 1: Vernacular Ingest & Hinglish Intent Parser (adaptionService.js)  │
│     │                                                                      │
│     ▼                                                                      │
│  Stage 2: Deterministic Statutory Guardrails (gstValidator.js)             │
│           • CBIC 15-char GSTIN Mod-36 Check-Digit & State Registry (01-38) │
│           • Official HSN-to-GST Slab Verifier (0% / 5% / 12% / 18% / 28%)  │
│           • Interstate IGST vs Intrastate CGST+SGST & MRP Breach Checks    │
│           • SQLite Duplicate Invoice Ledger Check                          │
│     │                                                                      │
│     ▼                                                                      │
│  Stage 3: Adaption AI Continual Vendor Memory (adaptionService.js + db.js) │
│           • Adaption Cloud API (when ADAPTION_API_KEY set) + Hybrid Local  │
│           • Per-vendor SKU contract baselines, drift % & freebie schemes   │
│           • Live Feedback Loop: POST /api/adaption/feedback                │
│     │                                                                      │
│     ▼                                                                      │
│  Stage 4: Financial Leakage Quantification & SQLite WAL Commit (db.js)     │
│     │                                                                      │
│     ▼                                                                      │
│  Stage 5: Autonomous Dispatch (Hinglish WhatsApp Debit Note + GSTR-2B CSV) │
└──────────────────────────────┬─────────────────────────────────────────────┘
                               │
                               ▼
┌────────────────────────────────────────────────────────────────────────────┐
│                PERSISTENCE · Native Node 22 SQLite (WAL Mode)              │
│   Tables: sku_price_memory · audits · disputes · adaption_events           │
└────────────────────────────────────────────────────────────────────────────┘
```

---

## Partner Track Proof

### 1. Best Use of Adaption AI
- **Service Layer (`server/adaptionService.js`)**: Orchestrates the 5-stage agentic pipeline, connects to Adaption AI (`ADAPTION_BASE_URL` / `ADAPTION_MODEL` via `ADAPTION_API_KEY`) with timeout + graceful hybrid fallback so Demo Day never fails.
- **Continual Vendor Memory (`POST /api/adaption/feedback` & `src/components/AdaptionMemoryView.jsx`)**: Every merchant decision (`Accept New Rate` or `Lock Contract Rate`) updates store-specific SKU baselines, confidence weights, and tolerance bands in real time without model redeployment.
- **Live Glass-Box Telemetry (`src/components/AdaptionTracePanel.jsx`)**: Streams per-stage latency (`ms`), CBIC deterministic proofs, vendor-memory diffs, and structured JSON over SSE (`POST /api/audit/stream`).

### 2. Best Build with OxCode
- Modular, incremental git commit discipline across core backend, GST guardrails, Adaption pipeline, UI/UX design system, and documentation.
- To authenticate and push commits under your OxCode account for track verification:
  ```bash
  npm install -g oxcode-ai
  oxcode login
  # Commit every module update via the OxCode agent before pushing to your public GitHub repo
  ```

---

## Local Setup & Production Deployment

### Prerequisites
- Node.js `v22+` (uses built-in `node:sqlite` — zero native C++ build dependencies!)

### Run Locally
```bash
git clone <YOUR_PUBLIC_REPO_URL>
cd khataguard
cp .env.example .env   # Optional: add your ADAPTION_API_KEY
npm install
npm run build
npm start              # Runs API + built frontend together on http://localhost:3000
```

For hot-reload development:
```bash
npm run dev            # Express API on :3000 + Vite UI on :5173
```

### 1-Click Cloud Deploy (Render / Railway / Rack'Em VPS)
- **Build Command:** `npm install && npm run build`
- **Start Command:** `npm start`
- **Environment Variables:** `NODE_ENV=production`, `PORT=3000`, `ADAPTION_API_KEY=<your-key>` (optional)

---

## API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Service & Adaption Engine status |
| `GET` | `/api/dashboard` | Live SQLite aggregated KPIs & recent audits |
| `GET` | `/api/scenarios` | 3 pre-loaded Indian Kirana/MSME judge scenarios |
| `POST` | `/api/audit/stream` | SSE streaming 5-stage Adaption audit pipeline |
| `POST` | `/api/audit` | Synchronous JSON 5-stage audit execution |
| `GET` | `/api/audits/:id/export` | Downloadable GSTR-2B reconciliation CSV |
| `GET/POST/PATCH` | `/api/disputes` | Create & settle distributor credit-note recovery tickets |
| `GET` | `/api/memory` | Inspect Adaption Vendor Price Memory & learning log |
| `POST` | `/api/adaption/feedback` | Continual-learning policy update (`Accept Rate` / `Lock Contract`) |
