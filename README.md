# Ink in Blue Studio

A local web app for creating Instagram carousel posts for the **Ink in Blue** brand — calm, watercolor, “5-minute art break” style content.

You can:

1. **Idea & Carousel** — describe a post idea and generate 3–6 slides (titles + body copy)
2. **Design Canvas** — style each slide (background, colors, fonts, frost overlay, logo)
3. **Caption & Tags** — generate caption + hashtags, then export PNGs ready for Instagram

AI writing is powered by either:

- **Gemini (default)** — Google Vertex AI (ADC locally; Workload Identity Federation on Vercel), or optional AI Studio API key
- **ChatGPT (Codex)** — local Codex App Server using your ChatGPT / Codex CLI login (no OpenAI API billing key). **Unavailable on Vercel.**

Deploy guide: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)

---

## Requirements

- Python **3.10+**
- A modern browser
- **For Gemini (recommended):** Google Cloud project with Vertex AI enabled + `gcloud` ADC login
- **Optional:** Google AI Studio API key (fallback when Vertex is disabled)
- **Optional:** [Codex CLI](https://github.com/openai/codex) installed and signed in (only needed for ChatGPT Codex)

---

## Quick start

### 1. Clone the repo

```bash
git clone https://github.com/frahjokhio/Ink-in-Blue-Studio.git
cd Ink-in-Blue-Studio
```

### 2. Create a virtual environment (recommended)

```bash
python -m venv .venv
```

**Windows (PowerShell):**

```powershell
.\.venv\Scripts\Activate.ps1
```

**macOS / Linux:**

```bash
source .venv/bin/activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Create your `.env` file

Copy the example env file:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Then edit `.env` (see Gemini and Codex sections below).

### 5. Start the app

**Recommended (starts Codex App Server if needed, then FastAPI):**

```bash
python start.py
```

Or FastAPI only:

```bash
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

Open: [http://127.0.0.1:8000](http://127.0.0.1:8000)

---

## Connect Gemini

Gemini is the default AI provider in the UI. Choose one backend in `.env`.

### Option A — Vertex AI + ADC (recommended)

Uses your Google Cloud project credits / quota. No API key is sent from the app.

1. Enable **Vertex AI API** on project `ink-in-blue-studio` (or your project).
2. Authenticate Application Default Credentials:

```bash
gcloud auth application-default login
gcloud auth application-default set-quota-project ink-in-blue-studio
```

3. Configure `.env`:

```env
GOOGLE_GENAI_USE_VERTEXAI=true
GOOGLE_CLOUD_PROJECT=ink-in-blue-studio
GOOGLE_CLOUD_LOCATION=global
GOOGLE_MODEL=gemini-3.8-flash
```

4. Restart the app and keep **AI Provider → Gemini (Default)** selected.

Notes:

- Local credentials come from ADC. On Vercel, Vertex uses short-lived WIF credentials from the request OIDC token (no JSON key file).
- The app never exposes credentials to the frontend.
- If `global` does not serve your chosen model, try a regional location such as `us-central1`.
- Install the SDK dependency: `pip install -r requirements.txt` (includes `google-genai` and `google-auth`).

### Option B — Google AI Studio API key (fallback)

1. Create an API key in [Google AI Studio](https://aistudio.google.com/apikey).
2. Put it in `.env`:

```env
GOOGLE_GENAI_USE_VERTEXAI=false
GOOGLE_API_KEY=your_gemini_api_key_here
GOOGLE_MODEL=gemini-3.8-flash
```

3. Restart the app.

Notes:

- Free-tier AI Studio keys have rate limits / quotas (`429`). If that happens, wait and retry, use Vertex, or switch to Codex.

---

## Connect ChatGPT Codex

Codex does **not** use an `OPENAI_API_KEY` in this project. It talks to a local **Codex App Server** over WebSocket, using the account already signed into the Codex CLI.

### 1. Install and sign in to Codex CLI

Install Codex CLI, then authenticate with your ChatGPT account (the same subscription you use for Codex).

Confirm `codex` is on your PATH:

```bash
codex --version
```

### 2. Configure Codex in `.env`

```env
CODEX_APP_SERVER_URL=ws://127.0.0.1:4500
CODEX_MODEL=gpt-6-luna
CODEX_EFFORT=low
CODEX_TIMEOUT_SECONDS=120
```

- Leave `CODEX_MODEL` blank to use the App Server’s default from `model/list`.
- If a model fails (unsupported on your plan), set a model your account can use.

### 3. Start Codex App Server

**Option A — one command with the app**

```bash
python start.py
```

This starts Codex App Server on `ws://127.0.0.1:4500` (if it isn’t already running), then starts FastAPI.

**Option B — start Codex yourself**

```bash
codex app-server --listen ws://127.0.0.1:4500
```

Check readiness:

```bash
# should return HTTP 200
curl http://127.0.0.1:4500/readyz
```

### 4. Use Codex in the UI

1. Open the studio at [http://127.0.0.1:8000](http://127.0.0.1:8000)
2. Choose **AI Provider → ChatGPT (Codex)**
3. Generate slides / captions as usual

Notes:

- If Codex is down, the app shows a clear error. It does **not** silently fall back to Gemini.
- Codex can keep conversation context across slide generation, captions, and revisions.
- Use **New conversation** in the top AI bar to start a fresh Codex thread.
- On Vercel, Codex is marked unavailable in the UI and API (`503` if requested).

---

## Deploy to Vercel

See **[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)** for:

- Workload Identity Federation (preferred Vertex auth online)
- Vercel env vars and OIDC
- Optional AI Studio API-key fallback (confirm billing first)
- Codex availability limits

---

## Project layout (short)

| Path | Purpose |
|------|---------|
| `app/main.py` | FastAPI routes + static UI |
| `app/gemini.py` | Gemini generation |
| `app/gcp_credentials.py` | Vertex ADC / Vercel WIF credentials |
| `app/runtime.py` | Local vs Vercel flags |
| `app/providers/` | Gemini / Codex provider routing |
| `app/codex_client.py` | Codex App Server WebSocket client |
| `start.py` | One-command startup (Codex + FastAPI) |
| `vercel.json` | Vercel function limits |
| `docs/DEPLOYMENT.md` | Production deploy guide |
| `index.html` / `app.js` / `styles.css` | Studio UI |
| `.env.example` | Env template (copy to `.env`) |

---

## Useful API checks

```bash
curl http://127.0.0.1:8000/api/health
curl http://127.0.0.1:8000/api/providers
```

---

## Tests

```bash
pytest -q
```

---

## Safety notes

- Never commit `.env` (it is gitignored).
- Do not share Gemini API keys.
- Codex App Server on `127.0.0.1` is for local use.

---

## License / brand

Built for **Ink in Blue** Instagram content workflows. Keep brand voice calm, warm, and pressure-free.
