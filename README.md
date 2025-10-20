# Onebox Assignment (zip-ready)

This repository contains a backend (Node + TypeScript) and a minimal frontend (React + Vite) scaffold for the Onebox assignment.

Features included:
- IMAP skeleton (imapflow) for real-time sync (enable with credentials)
- Elasticsearch docker-compose
- OpenAI integration ready (put your key in .env)
- AI classification pipeline
- Slack + webhook triggers for 'Interested' emails
- Simple frontend to search and view emails
- Postman collection for quick testing

## Quick start (backend)
1. Copy `.env.example` to `.env` and fill in your keys (OPENAI_API_KEY is required for AI features).
2. Start Elasticsearch:
   ```
   docker compose up -d
   ```
3. Install dependencies & start backend:
   ```
   npm install
   npm run dev
   ```
4. Import `postman_collection.json` in Postman and test endpoints:
   - POST http://localhost:4000/api/index
   - GET  http://localhost:4000/api/search?q=shortlisted

## Quick start (frontend)
1. Open `frontend/` in a new terminal.
2. Run:
   ```
   npm install
   npm run dev
   ```
3. Frontend runs at http://localhost:5173 and proxies to backend for API requests.

