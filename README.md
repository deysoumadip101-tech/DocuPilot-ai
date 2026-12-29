# DocuPilot

**Tagline:** *Your Business. Every Rule. One Smart Guide.*

India's AI-powered business compliance navigator for startups, MSMEs, and small-business owners.

## Key Features

- **Editorial Landing Page** — Clear value proposition, sector pathway cards, 4-step workflow, official public portals directory, FAQ accordion, and mandatory disclaimers.
- **AI Business Discovery Engine** — Describe a business in natural language or voice, then answer only the conditional follow-up questions relevant to that sector, state, turnover, and activity.
- **RAG-Grounded Compliance Intelligence** — Retrieves supporting records from official Indian government portals (MCA, GST Portal, Udyam Registration, FSSAI FoSCoS, NSWS, DGFT, State Labour, Professional Tax, PCB, Fire Safety, Legal Metrology, EPFO/ESIC) before assessing applicability. Never fabricates statutory fees or portal URLs.
- **Honest Statutory Fee Display** — Verified government fees (e.g., ₹0 Udyam, ₹0 GST, ₹100/year FSSAI Basic, ₹500 DGFT IEC) are shown clearly. State/municipality-dependent fees are explicitly marked *"Verification required — consult the relevant government authority."*
- **Interactive Dashboard & Phased Roadmap** — Filterable regulatory pathway, slide-over requirement detail drawers, progress trackers, and sequential 4-phase roadmap.
- **Document Checklist Generator** — Tailored interactive checkboxes with progress persistence and real downloadable PDF export (`jspdf`).
- **Multilingual Voice Assistant** — Speech-to-text and text-to-speech in **English, Hindi, and Bengali** with graceful text fallback when microphone permissions are unavailable.
- **Mock Application Generator** — Edit, preview, and download clearly marked draft PDF preparation copies (never claims official submission).
- **Contextual AI Assistant** — Profile-aware Q&A grounded in retrieved official sources with clickable portal citations.
- **Hackathon Demo Mode** — Instant preloaded business profile (**Mussy's Kitchen**, Kolkata, West Bengal, Cloud Kitchen, Sole Proprietorship) working without paid APIs or database setup.

## Architecture

This app runs as a cohesive full-stack **React + TypeScript + Tailwind CSS + Express (`server.ts`)** application using the server-side **`@google/genai`** SDK (`ai.interactions.create` with `gemini-helium`).

- Frontend: `src/components/`, `src/utils/`, `src/data/`, `src/types/`
- Backend API (`server.ts`):
  - `GET /api/health` — Reports server status and whether `GEMINI_API_KEY` is configured.
  - `POST /api/rag/search` — Retrieves matching official regulatory records.
  - `POST /api/ai/assess` — Grounded structured JSON compliance assessment via Gemini Interactions API.
  - `POST /api/ai/chat` — Contextual multilingual compliance assistant grounded in retrieved sources.
- Persistence: Local browser storage (`localStorage`) for instant zero-config usage and Demo Mode. To connect **Supabase PostgreSQL** or an external **Python FastAPI** microservice in your own deployment, point `src/utils/api.ts` at your hosted API origin and configure database tables for `business_profiles`, `compliance_assessments`, and `checklist_items`.

## Running Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and optionally set `GEMINI_API_KEY` for live AI synthesis (Demo Mode & Official-Source Rule Engine work without a key).
3. Start the full-stack dev server on port 3000:
   ```bash
   npm run dev
   ```
4. Run unit tests:
   ```bash
   npx --yes tsx --test src/utils/complianceEngine.test.ts
   ```
5. Build for production:
   ```bash
   npm run build
   ```

## Disclaimer

> DocuPilot provides informational guidance based on available official sources. It is not a government authority and does not replace professional legal or regulatory advice. Always verify requirements with the relevant authority.
