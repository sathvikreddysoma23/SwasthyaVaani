# SwasthyaVaani prototype

Voice-first hospital registration, wayfinding, triage, clinician briefs, translation, and prescription explanations. The existing React UI and its design are served by the Express backend.

## Run with Docker

```sh
docker compose up --build
```

Open http://localhost:3000. Docker Compose starts the app and MongoDB. No `.env` file or provider key is required. Without keys, local fallback behavior keeps the prototype usable. For provider-backed speech and translation, copy `.env.example` to `.env`, add `SARVAM_API_KEY` and/or `NVIDIA_API_KEY`, then restart Compose.

Sarvam receives microphone audio for transcription and text for spoken audio when `SARVAM_API_KEY` is configured. NVIDIA Nemotron receives patient-reported text for translation and the pre-visit brief when `NVIDIA_API_KEY` is configured. The emergency red-flag check stays deterministic and runs before routine triage guidance; symptoms are not sent to Nemotron for triage. Provider requests are made by the server, never directly from the browser.

## Local development

```sh
npm install
npm run dev
```

In a second terminal, run `npm start`. Vite proxies `/api` to port 3001. To persist local records, start MongoDB and set `MONGODB_URI`; without it, the backend uses in-memory storage.

## Backend routes

- `GET /api/health` reports database and provider-key status.
- `POST /api/voice/transcribe` accepts raw audio bytes and an optional `?language=hi-IN` query.
- `POST /api/voice/speak` accepts `{ "text": "...", "language": "hi-IN" }`.
- `POST /api/op/register`, `GET /api/queue/:token`, and `GET /api/nav/route?to=...` support registration and wayfinding.
- `POST /api/triage/assess` runs the emergency guard before routine guidance.
- `POST /api/brief/generate` stores a structured intake brief in MongoDB.
- `POST /api/translate` translates consultation turns with Nemotron when configured.
- `POST /api/rx/explain` returns the included prototype prescription cards.
