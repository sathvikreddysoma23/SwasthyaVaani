# SwasthyaVaani

Multilingual hospital voice companion for indoor navigation, pre-visit clinical intake briefs, real-time two-way consultation translation, and voice-explained prescriptions across English, Hindi, Telugu, Tamil, and Kannada.

## Run with Docker (Zero `.env` Required)

### Option 1: Docker Compose (App + MongoDB)

```sh
git clone https://github.com/sathvikreddysoma23/SwasthyaVaani.git
cd SwasthyaVaani
docker compose up --build
```

Then open **http://localhost:3000**.

### Option 2: Single Container from `Dockerfile`

```sh
docker build -t swasthyavaani .
docker run -p 3000:3000 swasthyavaani
```

Then open **http://localhost:3000**.

- **No `.env` or API key is required to run and inspect the website:** without `.env`, the built React UI loads on `http://localhost:3000` and API routes operate with built-in local fallbacks and in-memory storage (or the Compose `mongo:7` container).
- **To enable live AI & Cloud DB:** copy `.env.example` to `.env`, set `MONGODB_URI`, `SARVAM_API_KEY`, and `NVIDIA_API_KEY`, then run `docker compose up -d --build` (or pass `--env-file .env -e PORT=3000` to `docker run`).

## Local Development

```sh
npm install
npm run server
```

In a second terminal:

```sh
npm run dev
```

Open **http://localhost:5173** (Vite proxies `/api` to Express on port `3001`).

## Backend Routes

- `GET /api/health` — reports MongoDB and Sarvam/Nemotron configuration status.
- `POST /api/voice/transcribe` — transcribes recorded speech audio via Sarvam AI (`saaras:v4`).
- `POST /api/voice/speak` — synthesizes spoken audio in regional languages via Sarvam AI (`bulbul:v3`).
- `POST /api/brief/generate` — summarizes patient intake into a clinical brief via NVIDIA Nemotron and stores it in MongoDB.
- `POST /api/translate` — translates consultation messages between Doctor and Patient via NVIDIA Nemotron.
- `POST /api/op/register`, `GET /api/queue/:token`, `GET /api/nav/route`, `POST /api/rx/explain` — hospital OP routing and prescription explanation endpoints.
