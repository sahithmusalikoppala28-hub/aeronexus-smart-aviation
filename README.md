# AeroNexus – Intelligent Airport Disruption Management & Recovery Platform

**Tagline:** *Intelligent Airport Operations. Smarter Disruption Recovery.*

AeroNexus is a full-stack, AI-assisted airport operations control and disruption recovery platform supporting three Indian airports:

1. **VTZ** – Visakhapatnam International Airport (Vizag, Andhra Pradesh)
2. **BOM** – Chhatrapati Shivaji Maharaj International Airport (Mumbai, Maharashtra)
3. **HYD** – Rajiv Gandhi International Airport (Hyderabad, Telangana)

---

## Key Features

- **Airport Selector & All-Airports Overview:** Instant switching between `VTZ`, `BOM`, `HYD`, and combined network scope.
- **Operations Dashboard:** KPI cards, Recharts Flight Status Pie Chart, Hourly Activity Area Chart, Airport Disruption Comparison, Active Alerts, and AI Recovery Activity.
- **Flight Management & Flight Details:** Search, filter, sort, colour-coded status pills (`Green`: On Time, `Yellow`: Delayed, `Red`: Cancelled, `Purple`: Diverted), and deep flight inspection view.
- **Disruption Simulator & AI Trigger:** Simulate 8 disruption categories and launch **"Analyse Disruption with AI"**.
- **Six Specialised AI Agents (LangGraph Sequential Pipeline + Groq Llama 3.3):**
  1. Flight Delay Agent
  2. Passenger Agent
  3. Gate Management Agent
  4. Baggage Management Agent
  5. Crew Management Agent (enforces deterministic DGCA FDTL duty-time & rest limits)
  6. Resolution Agent (synthesises structured human-in-the-loop recovery plan)
- **AI Recovery Planning:** Structured breakdown, interactive recovery checklist, and **Approve / Reject** decision-support workflow (AI recommendations never auto-execute operational changes).
- **Passenger Management & Help Chatbot:** Synthetic demo manifest, rebooking suggestions, demo QR check-in passes, and a global **Passenger Help Bot** to clear passenger doubts.
- **Gate, Baggage & Crew Management:** Conflict detection, transfer baggage MCT alerts, and deterministic FDTL rule enforcement.
- **Notifications & Reports:** Simulated notification stream, future WhatsApp Business Platform blueprint, analytics charts, audit logs, and CSV export.

---

## Project Structure

```text
├── frontend/                  # React + Vite + Tailwind CSS + Recharts + Lucide React
│   ├── src/
│   │   ├── components/        # Layout, AirportSelector, StatusBadge, PassengerChatbot, QrCodeModal
│   │   ├── context/           # AeroNexusContext (state + backend/simulation orchestration)
│   │   ├── data/              # Simulated VTZ, BOM, HYD dataset
│   │   ├── pages/             # 12 modular application pages
│   │   └── services/          # REST API client + local LangGraph simulator fallback
└── backend/                   # Python + Flask + SQLAlchemy + LangGraph + Groq Llama 3.3
    ├── agents/                # LangGraph StateGraph + Groq Llama 3.3 JSON-validated client
    ├── routes/                # REST API endpoints + CSV export + chatbot
    ├── models.py              # 12 SQLAlchemy models (every airport record linked via airport_id)
    ├── rules.py               # Deterministic FDTL & gate buffer rules
    ├── seed.py                # Initial VTZ/BOM/HYD seeding
    └── app.py                 # Flask entry point
```

---

## Running Locally

### 1. Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`. Even without the backend running, the frontend operates cleanly in **Standalone Simulated Mode** with clear simulated-data indicators.

### 2. Backend (Flask + SQLAlchemy + LangGraph + Groq)

```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
# Add GROQ_API_KEY in .env to enable Llama 3.3 via Groq (optional; deterministic fallback works without key)
python app.py
```

Backend runs at `http://localhost:5000` and automatically initialises SQLite (`aeronexus.db`) with seed data. Set `DATABASE_URL` in `.env` to a PostgreSQL connection string for production.

---

## Safety & Data Disclaimer

- All schedules, telemetry, crew duty logs, baggage tags, and passenger records are **synthetic/simulated demo data** and are clearly labelled as such.
- AI recommendations are strictly **decision support** and require explicit operator approval.
- Deterministic regulatory rules (`backend/rules.py` and `frontend/src/services/agentSimulator.js`) enforce crew duty-time and rest limits and cannot be overridden by AI outputs.
