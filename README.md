# Patch — AI-Powered IT Support

Patch is an AI-driven IT support platform that lets users report and track device issues, upload supporting PDFs, and chat with an LLM-powered agent.

## Stack

- **Framework**: Next.js 16 (App Router, Turbopack)
- **Database**: SQLite via `better-sqlite3`
- **Auth**: JWT in httpOnly cookies (`jose`)
- **LLM**: Ollama (`gemma4:31b-cloud`) via local API
- **PDF Parsing**: `pdf-parse`
- **Styling**: Tailwind CSS v4

## Getting Started

1. Copy environment variables:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` with your JWT secret and Ollama URL.

3. Install dependencies:
   ```bash
   npm install
   ```

4. Start Ollama with the `gemma4:31b-cloud` model running on `http://localhost:11434`.

5. Run the development server:
   ```bash
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000) to access the app.

## Features

- **Auth**: Sign up / log in with JWT sessions. Protected routes redirect to login.
- **Home**: Device tiles (VDI, Printer, Network, Laptop, Email, Software) with per-tile PDF upload.
- **PDF Upload**: `POST /api/upload` — extracts text immediately, stores in DB.
- **AI Chat**: `POST /api/chat` — RAG-based flow using uploaded docs + Ollama LLM.
- **Incidents**: Auto-created on first chat message. Listed at `/incidents`.
- **Incident Detail**: `/incidents/[id]` — conversation history, timeline, details panel, and feedback form for resolved incidents.
- **Escalation**: LLM-triggered (keyword detection) or manual via `PATCH /api/incidents/[id]/status`.
- **Feedback**: `POST /api/incidents/[id]/feedback` — one-time rating (1–5) + comments.

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/signup` | Create account |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/logout` | Logout |
| GET | `/api/auth/me` | Current user |
| POST | `/api/upload` | Upload PDF (multipart) |
| POST | `/api/chat` | Send message, get LLM response |
| GET | `/api/incidents` | List user incidents |
| GET | `/api/incidents/[id]` | Incident detail + conversations |
| PATCH | `/api/incidents/[id]/status` | Update status/priority |
| POST | `/api/incidents/[id]/feedback` | Submit feedback |

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `JWT_SECRET` | `patch-secret-key-change-in-production` | JWT signing secret |
| `OLLAMA_URL` | `http://localhost:11434` | Ollama base URL |
