# Sinachi AI Agent Integration

`services/ai-agent` is the Sinachi-shaped version of the copied `AI_Repo_v2` idea. The copied repo is not imported or used at runtime. This service keeps the useful pattern: authenticated agent endpoint, conversation persistence, patient context, health checks, LLM synthesis, and LiveKit session boundaries, but the backend is now one FastAPI app.

## Runtime

- Backend service: `services/ai-agent`
- Frontend proxy routes: `apps/client/app/api/ai/*`
- Seed data store: `services/ai-agent/data/dummy-database.json`
- Default service URL: `http://localhost:8010/api`

## Demo Auth

Use this local account:

```text
email: ashley@sinachi.com
password: demo1234
```

The service returns an HMAC-signed bearer token. This is intentionally practice auth, not production identity.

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
AI_AGENT_DATA_PATH=/absolute/path/to/seed-database.json
AI_AGENT_TIMEZONE=Africa/Lagos
AI_AGENT_URL=http://localhost:8010/api
NEXT_PUBLIC_AI_AGENT_URL=http://localhost:8010/api

# Optional LLM synthesis. Without these, the tool-using care agent still works.
AI_AGENT_LLM_PROVIDER=openai
AI_AGENT_LLM_MODEL=gpt-4o-mini
AI_AGENT_OPENAI_API_KEY=...

# Optional LiveKit voice/video.
LIVEKIT_URL=wss://your-project.livekit.cloud
LIVEKIT_API_KEY=...
LIVEKIT_API_SECRET=...
LIVEKIT_AGENT_NAME=sinachi-medical-agent
LIVEKIT_WEBHOOK_SECRET=shared-local-secret
SINACHI_AI_AGENT_BASE=http://127.0.0.1:8000
```

Run the optional LiveKit worker in another terminal after installing the extra:

```bash
cd services/ai-agent
pip install -e ".[livekit-agent]"
SINACHI_AI_AGENT_BASE=http://127.0.0.1:8010 \
LIVEKIT_WEBHOOK_SECRET=shared-local-secret \
python scripts/sinachi_livekit_agent.py dev
```

`SINACHI_AI_AGENT_BASE` can be omitted if the worker has `AI_AGENT_URL` or
`NEXT_PUBLIC_AI_AGENT_URL`; the worker strips a trailing `/api` automatically.
Use the same host and port as your running FastAPI service.
The API uses access-token dispatch by default, so the room token can be created
before the participant joins. Set `LIVEKIT_API_DISPATCH=true` only if you want
the API to call LiveKit's dispatch endpoint immediately while creating the
session.
For local DNS environments that resolve the LiveKit project host but fail to
resolve LiveKit Inference, set `LIVEKIT_AGENT_GATEWAY_IPS` to the current
public DNS answers for `agent-gateway.livekit.cloud`.

For staging/production, LiveKit voice/video needs a separate long-running worker.
Do not deploy this worker as a Vercel serverless function: the FastAPI project can
issue room tokens, but the media agent must stay connected to LiveKit to accept
room dispatches.

Recommended staging layout:

1. Keep `services/ai-agent` on Vercel or your API host for auth, context, chat,
   and `POST /api/agent/livekit/token`.
2. Deploy `scripts/sinachi_livekit_agent.py` as a persistent worker on Render,
   Fly.io, Railway, ECS, a VM, or LiveKit Agents hosting.
3. Point both the API and worker at the same LiveKit Cloud project and use the
   same agent name.

Worker container:

```bash
cd services/ai-agent
docker build -f Dockerfile.livekit-worker -t sinachi-livekit-worker .
docker run --env-file .env.livekit-worker sinachi-livekit-worker
```

Required worker env:

```bash
LIVEKIT_URL=wss://your-project.livekit.cloud
LIVEKIT_API_KEY=...
LIVEKIT_API_SECRET=...
LIVEKIT_AGENT_NAME=sinachi-medical-agent
LIVEKIT_WEBHOOK_SECRET=same-secret-as-api
SINACHI_AI_AGENT_BASE=https://your-ai-agent-domain.com
```

The worker also accepts `AI_AGENT_LIVEKIT_URL`,
`AI_AGENT_LIVEKIT_API_KEY`, `AI_AGENT_LIVEKIT_API_SECRET`,
`AI_AGENT_LIVEKIT_AGENT_NAME`, and `AI_AGENT_LIVEKIT_WEBHOOK_SECRET` as aliases.
It also accepts `AI_AGENT_URL` or `NEXT_PUBLIC_AI_AGENT_URL` for the backend URL.

Required API env:

```bash
LIVEKIT_URL=wss://your-project.livekit.cloud
LIVEKIT_API_KEY=...
LIVEKIT_API_SECRET=...
LIVEKIT_AGENT_NAME=sinachi-medical-agent
LIVEKIT_WEBHOOK_SECRET=same-secret-as-worker
```

Failure modes:

- Voice/video buttons disabled: API is missing LiveKit env vars or `livekit-api`.
- Room opens but no assistant joins: worker is not deployed, crashed, has a
  different `LIVEKIT_AGENT_NAME`, or is connected to a different LiveKit project.
- Assistant joins but cannot answer: `SINACHI_AI_AGENT_BASE` or
  `LIVEKIT_WEBHOOK_SECRET` is wrong, so the worker cannot call
  `/api/agent/livekit/transcript`.
- Worker joins and then closes with STT/TTS DNS errors: the worker host cannot
  resolve `agent-gateway.livekit.cloud`. Fix the host DNS resolver or set a
  local `LIVEKIT_AGENT_GATEWAY_IPS` override for development only.

## Deploy

Deploy the web app and AI agent as two Vercel projects from the same Git repo.

1. Deploy `services/ai-agent` as the FastAPI project.
   - Root Directory: `services/ai-agent`
   - Framework Preset: FastAPI / Python if selectable; otherwise leave the detected preset alone
   - Install Command: use the repo `vercel.json` value, which skips the monorepo install
   - Build Command: use the repo `vercel.json` value, which skips Turbo
   - Output Directory: use the repo `vercel.json` value, `.`
   - App entrypoint: `api/index.py`, which re-exports `app.main:app`
   - Required env:
     - `AI_AGENT_AUTH_SECRET`
     - `AI_AGENT_CORS_ORIGINS=https://your-client-domain.com`
   - Optional env:
     - `AI_AGENT_LLM_PROVIDER=openai`
     - `AI_AGENT_LLM_MODEL=gpt-4o-mini`
     - `AI_AGENT_OPENAI_API_KEY=...`
     - LiveKit variables from the local section above

2. Deploy `apps/client` as the Next.js app.
   - Root Directory: `apps/client`
   - Framework Preset: Next.js
   - Install command: `cd ../.. && pnpm install --frozen-lockfile`
   - Build command: `cd ../.. && pnpm --filter @sinachi/client build`
   - Required env:
     - `AI_AGENT_URL=https://your-ai-agent-domain.com/api`
     - `NEXT_PUBLIC_AI_AGENT_URL=https://your-ai-agent-domain.com/api`
   - Optional env:
     - `FLUTTERWAVE_SECRET_KEY=...` enables live Sinachi Care Market checkout links. Without it, the checkout route returns a practice success URL.

3. Keep the AI agent private when possible.
   The browser talks to the Next app's `/api/ai/*` routes, and those server routes proxy to `AI_AGENT_URL`. Only expose the agent publicly if your host cannot do private service networking.

4. Use the bundled seed data store for personal practice.
   The bundled `data/dummy-database.json` is enough for practice flows. On Vercel, the app seeds that file into `/tmp/sinachi-ai-agent/dummy-database.json` and writes there. Those writes are not durable, so chat history may reset between deployments or function instances.

## Notes

- The JSON file is the current persistence layer for the practice environment.
- Chat messages, appointment requests, and LiveKit room bindings are appended into the JSON file.
- The agent chooses medical tools for appointments, care meetings, medical conditions, symptoms, medications, and food advice. If an OpenAI-compatible key is configured, the LLM synthesizes the final response from those tool results; otherwise the built-in care synthesizer responds.
- LiveKit token creation returns a LiveKit Meet join URL for voice/video. The optional worker accepts final transcripts and routes them back through `POST /api/agent/livekit/transcript`.
- Production work should replace the JSON store with the platform persistence layer and connect auth to the identity service.
