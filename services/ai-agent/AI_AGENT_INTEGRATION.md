# Sinachi AI Agent Integration

`services/ai-agent` is the Sinachi-shaped version of the copied `AI_Repo_v2` idea. The copied repo is not imported or used at runtime. This service keeps the useful pattern: authenticated agent endpoint, conversation persistence, patient context, health checks, LLM synthesis, and LiveKit session boundaries, but the backend is now one FastAPI app.

## Runtime

- Backend service: `services/ai-agent`
- Frontend proxy routes: `apps/client/app/api/ai/*`
- Demo database: `services/ai-agent/data/dummy-database.json`
- Default service URL: `http://localhost:8010/api`

## Demo Auth

Use this local account:

```text
email: ashley@sinachi.com
password: demo1234
```

The service returns an HMAC-signed bearer token. This is intentionally local-demo auth, not production identity.

## API

- `GET /api/health`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/agent/context`
- `GET /api/agent/conversations`
- `GET /api/agent/capabilities`
- `POST /api/agent/message`
- `POST /api/agent/livekit/token`
- `POST /api/agent/livekit/transcript`

## Run Locally

```bash
cd services/ai-agent
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8010

pnpm --filter @sinachi/client dev
```

Optional environment variables:

```bash
AI_AGENT_AUTH_SECRET=replace-for-local-team
AI_AGENT_DATA_PATH=/absolute/path/to/dummy-database.json
AI_AGENT_URL=http://localhost:8010/api
NEXT_PUBLIC_AI_AGENT_URL=http://localhost:8010/api

# Optional LLM synthesis. Without these, the tool-using local agent still works.
AI_AGENT_LLM_PROVIDER=openai
AI_AGENT_LLM_MODEL=gpt-4o-mini
AI_AGENT_OPENAI_API_KEY=...

# Optional LiveKit voice/video.
LIVEKIT_URL=wss://your-project.livekit.cloud
LIVEKIT_API_KEY=...
LIVEKIT_API_SECRET=...
LIVEKIT_AGENT_NAME=sinachi-medical-agent
LIVEKIT_WEBHOOK_SECRET=shared-local-secret
```

Run the optional LiveKit worker in another terminal after installing the extra:

```bash
cd services/ai-agent
pip install -e ".[livekit-agent]"
SINACHI_AI_AGENT_BASE=http://127.0.0.1:8010 \
LIVEKIT_WEBHOOK_SECRET=shared-local-secret \
python scripts/sinachi_livekit_agent.py dev
```

## Deploy

Deploy the web app and AI agent as two services:

1. Deploy `services/ai-agent` as a Python web service.
   - Python version: `3.11+`
   - Install command: `pip install -r requirements.txt`
   - Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - Required env:
     - `AI_AGENT_AUTH_SECRET`
     - `AI_AGENT_DATA_PATH` if the platform needs an explicit writable path
     - `AI_AGENT_CORS_ORIGINS=https://your-client-domain.com`
   - Optional env:
     - `AI_AGENT_LLM_PROVIDER=openai`
     - `AI_AGENT_LLM_MODEL=gpt-4o-mini`
     - `AI_AGENT_OPENAI_API_KEY=...`
     - LiveKit variables from the local section above

2. Deploy `apps/client` as the Next.js app.
   - Root/package manager: repo root with `pnpm`
   - Build command: `pnpm --filter @sinachi/client build`
   - Start command for a Node host: `pnpm --filter @sinachi/client start`
   - Required env:
     - `AI_AGENT_URL=https://your-ai-agent-domain.com/api`
     - `NEXT_PUBLIC_AI_AGENT_URL=https://your-ai-agent-domain.com/api`

3. Keep the AI agent private when possible.
   The browser talks to the Next app's `/api/ai/*` routes, and those server routes proxy to `AI_AGENT_URL`. Only expose the agent publicly if your host cannot do private service networking.

4. Replace JSON storage before real production use.
   The local dummy database persists chat history by writing to `dummy-database.json`. On most serverless platforms the filesystem is ephemeral, so production chat history should move to Postgres, Redis, or the platform persistence layer.

## Notes

- No real database is used. The JSON file is the dummy persistence layer.
- Chat messages, local appointment requests, and LiveKit room bindings are appended into the JSON file.
- The agent chooses medical tools for appointments, care meetings, medical conditions, symptoms, medications, and food advice. If an OpenAI-compatible key is configured, the LLM synthesizes the final response from those tool results; otherwise the local synthesizer responds.
- LiveKit token creation returns a LiveKit Meet join URL for voice/video. The optional worker accepts final transcripts and routes them back through `POST /api/agent/livekit/transcript`.
- Production work should replace the JSON store with the platform persistence layer and connect auth to the identity service.
