# WorkElate Chief AI — Renewal Decision Auditor

An interactive audit dashboard for reviewing fleet/vendor renewal decisions. Instead of guessing from scattered emails and chats, it traces every answer step-by-step using exact timestamps, access rules, contracts, quotes, approvals, and handoffs.

---

## Why This Exists (In Simple Terms)

When a renewal deadline approaches, important details are spread across emails, chat threads, PDFs/documents, sign-offs, and task handoffs. A regular AI search can easily get tricked by:
- **Old or replaced quotes** that look valid on the surface
- **Bounced or draft emails** that were never actually delivered
- **Future updates** that hadn't happened yet at the time a question was asked
- **Private internal notes** that shouldn't be shared with a supplier or an unauthorized teammate

This app solves that with a **deterministic Python audit engine** paired with a **Next.js web interface**—so every decision is repeatable, explainable, and safe.

---

## Key Features

- **Pilot & Rollout Datasets:** Switch between the **1,000 Pilot** and **10,000 Rollout** datasets from the top bar.
- **Smart Audit Queue:** Search questions by ID, viewer name, lot, action, or prompt text, and filter by **All**, **Granted**, **Denied**, or specific actions (`escalate`, `pause_contact`, `review_price`, `request_hold`, `closed`).
- **4-Card Verdict Summary:** Instantly see whether buses are secured, the price delta (in INR and basis points), approval status, and the recommended next action.
- **5-Step Evidence Trail:** Follow the exact chain of records used to compute the answer, with one-click copyable record IDs.
- **Traps & Rejected Evidence:** See which bounced emails, unaccepted handoffs, or superseded quotes were filtered out and why.
- **Task Timeline Scrubber:** Jump between different timestamps on the same task to see how the decision evolves over time.
- **Replay Safety (Idempotency Check):** Click **Replay Duplicate Event** to re-run with duplicated mail, handoff, reminder, and document records and confirm the output stays 100% identical.
- **Privacy-Filtered Drafts:** Preview simulated internal reminders and supplier-facing email drafts with internal/sensitive fields explicitly redacted.
- **Zero-Leakage Access Control:** If a viewer does not have an active room grant at the question's timestamp, all five output groups return `null` with zero data leakage.
- **Light & Dark Mode:** Toggle between Warm Alabaster (light) and Obsidian Graphite (dark) themes in the header.

---

## How It Works

1. **Frontend (Next.js + React + Tailwind CSS):** Renders the audit console and lets you browse questions, scrub timelines, and inspect evidence.
2. **API Bridge (`/api/renewal`):** Calls `WorkElate-Both-Participants/Renewal/api_helper.py` via Python to list questions or analyze a specific question.
3. **Deterministic Engine (`starter.py`):**
   - Deduplicates and indexes 10 JSONL tables (`access`, `chat`, `documents`, `handoffs`, `mail`, `policy`, `reminders`, `signoffs`, `staff`, `tasks`) in chronological order.
   - Extracts structured fields (lot/schedule IDs, authorized supplier emails, cutoff times, and `Label | INR amount | term` pricing lines).
   - Evaluates access grants, active amendments, valid quotes, policy limits, and handoffs at the exact question timestamp.

---

## Project Structure

```text
WorkElate/
├── public/
│   └── logo.ico                        # Header brand icon (copied from favicon.ico)
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── ai/route.ts             # Optional Gemini AI endpoint (@google/genai)
│   │   │   └── renewal/route.ts        # Bridge to Python renewal analyzer
│   │   ├── globals.css                 # Theme tokens, glassmorphism & neomorphic styles
│   │   ├── layout.tsx                  # Root layout & Geist fonts
│   │   └── page.tsx                    # Main Renewal Decision Auditor dashboard
│   ├── components/
│   │   ├── DraftsAndJson.tsx           # Simulated drafts, redactions & raw JSONL viewer
│   │   ├── EvidencePipeline.tsx        # 5-step evidence trail & rejected traps grid
│   │   ├── QuestionSidebar.tsx         # Searchable & filterable audit queue
│   │   ├── ThemeToggle.tsx             # Light/dark theme switcher
│   │   └── VerdictCards.tsx            # 4 KPI summary cards
│   ├── lib/
│   │   └── ai.ts                       # Gemini AI helper
│   └── types/
│       └── renewal.ts                  # Shared TypeScript interfaces & action styles
└── WorkElate-Both-Participants/
    └── Renewal/
        ├── api_helper.py               # JSON API wrapper for the Next.js UI
        ├── starter.py                  # Core deterministic indexing & decision engine
        ├── check.py                    # Validation script
        ├── benchmark.py                # Performance benchmark script
        └── data/                       # 1,000 and 10,000 JSONL datasets
```

---

## Getting Started

### Prerequisites
- **Node.js** (18+ recommended) and **npm**
- **Python 3.9+** available as `python` in your `PATH` (used by `/api/renewal`)

### Installation & Running Locally

```bash
# 1. Install JavaScript dependencies
npm install

# 2. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

> **Optional AI Endpoint:** If you want to use `/api/ai`, add `GEMINI_API_KEY` to `.env.local` and restart the dev server. The main Renewal Decision Auditor works completely without an API key.

---

## Useful Commands

```bash
# Type-check TypeScript
npx tsc --noEmit

# Build for production
npm run build

# Start production server
npm run start
```
