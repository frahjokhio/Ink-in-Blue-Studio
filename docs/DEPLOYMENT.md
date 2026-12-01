# Deploy Ink in Blue Studio to Vercel

This app is a FastAPI monolith (`app/main.py`) that serves the studio UI and `/api/*` routes. On Vercel it runs as **one Python Function**.

## What works where

| Feature | Local | Vercel |
|---------|-------|--------|
| Studio UI + PNG export | Yes | Yes (browser-side canvas) |
| Gemini via Vertex AI | ADC (`gcloud auth application-default login`) | **Workload Identity Federation** (Vercel OIDC → GCP) |
| Gemini via AI Studio API key | Optional fallback | Optional fallback (see billing note) |
| ChatGPT Codex | Yes (local App Server) | **Unavailable** (UI + API gated) |

No database is required. Brand Memory / history stay in `localStorage`.

---

## 1. Google Cloud setup (Workload Identity Federation)

Prefer WIF over service-account JSON keys.

1. Open your GCP project (e.g. `ink-in-blue-studio`).
2. Enable **Vertex AI API**.
3. **IAM → Workload Identity Federation → Create pool**
   - Pool ID example: `vercel`
4. **Add OIDC provider** to the pool
   - Provider ID example: `vercel`
   - Issuer URL:
     - Team: `https://oidc.vercel.com/[TEAM_SLUG]`
     - Or global: `https://oidc.vercel.com`
   - Audience (simpler path): **Allowed audiences** → `https://vercel.com/[TEAM_SLUG]`
   - Attribute mapping: `google.subject` = `assertion.sub`
5. **Create a service account** for Vertex (example ID: `vercel-vertex`)
   - Grant **Vertex AI User** (and any quota/project roles you already use locally).
6. On that service account → **Permissions** → grant **Service Account Token Creator** / impersonation to the WIF principal, e.g.:

```text
principal://iam.googleapis.com/projects/PROJECT_NUMBER/locations/global/workloadIdentityPools/vercel/subject/owner:TEAM_SLUG:project:VERCEL_PROJECT_NAME:environment:production
```

Add matching principals for `preview` / `development` if you need those environments.

7. Collect values:

| Value | Env var |
|-------|---------|
| Project ID | `GOOGLE_CLOUD_PROJECT` (or `GCP_PROJECT_ID`) |
| Project number | `GCP_PROJECT_NUMBER` |
| Service account email | `GCP_SERVICE_ACCOUNT_EMAIL` |
| Pool ID | `GCP_WORKLOAD_IDENTITY_POOL_ID` |
| Provider ID | `GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID` |
| Location | `GOOGLE_CLOUD_LOCATION` (e.g. `global` or `us-central1`) |
| Model | `GOOGLE_MODEL` |

Optional: `GCP_AUDIENCE` if you configured GCP **Default audience** instead of Allowed audiences (use the full `https://iam.googleapis.com/projects/.../providers/...` URL from the provider details page).

Official reference: [Vercel ↔ GCP OIDC](https://vercel.com/docs/oidc/gcp)

---

## 2. Vercel project setup

1. Import the GitHub repo into Vercel.
2. Framework preset: **FastAPI** (`vercel.json` sets `"framework": "fastapi"`; entrypoint `app.main:app`).
3. Enable **OIDC** for the project (Project Settings → Security / OIDC) so Functions receive `x-vercel-oidc-token`.
4. Set environment variables (Production + Preview as needed):

```env
GOOGLE_GENAI_USE_VERTEXAI=true
GOOGLE_CLOUD_PROJECT=ink-in-blue-studio
GOOGLE_CLOUD_LOCATION=global
GOOGLE_MODEL=gemini-3.8-flash

GCP_PROJECT_ID=ink-in-blue-studio
GCP_PROJECT_NUMBER=123456789012
GCP_SERVICE_ACCOUNT_EMAIL=vercel-vertex@ink-in-blue-studio.iam.gserviceaccount.com
GCP_WORKLOAD_IDENTITY_POOL_ID=vercel
GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID=vercel
```

5. Deploy (`vercel` / Git push). `vercel.json` sets `maxDuration: 60` for Gemini latency.

---

## 3. API key fallback (not enabled by default)

Existing local fallback still works if you set:

```env
GOOGLE_GENAI_USE_VERTEXAI=false
GOOGLE_API_KEY=...
```

**Do not turn this on in production until you confirm AI Studio billing / quotas.**  
Vertex + WIF uses your GCP project billing. AI Studio keys use Google AI Studio quotas and pricing, which may differ (including free-tier 429s).

This app does **not** auto-fall back from WIF to an API key.

---

## 4. Smoke checks after deploy

```bash
curl https://YOUR_DEPLOYMENT/api/health
curl https://YOUR_DEPLOYMENT/api/providers
```

Expect:

- `codex_available: false`
- Codex provider `available: false`
- UI shows Codex disabled / struck through
- Open `/`, generate with Gemini, export PNG from Caption step

---

## 5. Local development (unchanged)

```bash
pip install -r requirements.txt
python start.py
```

- Gemini: ADC or API key via `.env`
- Codex: local App Server on `ws://127.0.0.1:4500`
