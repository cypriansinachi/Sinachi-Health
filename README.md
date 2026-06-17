# Sinachi Health Ecosystem

Sinachi Health is a full-stack healthcare platform built as a Turborepo monorepo. It combines patient and admin web apps, domain-oriented backend services, and a FastAPI AI agent that supports chat plus optional LiveKit voice/video sessions.

The current repository is a practice/product build, not a production medical system. It uses realistic service boundaries and deployment patterns, while some persistence is still file-backed or mock-backed for development speed.

## Architecture

| Area | Path | Stack | Responsibility |
| :--- | :--- | :--- | :--- |
| Patient/client app | `apps/client` | Next.js 16, React 19 | Patient portal, AI widget, care pages, marketplace flows, and frontend API proxy routes. |
| Admin app | `apps/admin` | Next.js | Admin-facing shell. |
| API gateway | `services/api-gateway` | NestJS | Edge service for routing and backend composition. |
| Identity | `services/identity-service` | NestJS, Prisma/PostgreSQL | Auth, users, roles, and identity boundaries. |
| Clinical | `services/clinical-service` | NestJS | Appointments, prescriptions, medical records, and clinical workflows. |
| Community | `services/community-service` | NestJS, MongoDB | Social/community and high-volume text domains. |
| Notifications | `services/notification-service` | NestJS, Redis | Email/SMS style side effects and realtime signaling. |
| AI agent API | `services/ai-agent` | FastAPI, Python | Authenticated AI chat, patient context, LiveKit token creation, transcript ingestion, and practice persistence. |
| LiveKit worker | `services/ai-agent/scripts/sinachi_livekit_agent.py` | LiveKit Agents, Python | Long-running voice/video worker that joins LiveKit rooms and speaks through STT/TTS. |
| Shared packages | `packages/*` | TypeScript | UI, types, and utilities shared across apps. |

## Repository Layout

```text
apps/
  admin/                 Admin app
  client/                Patient/client app and Next.js AI proxy routes

services/
  ai-agent/              FastAPI AI agent API and LiveKit worker
  api-gateway/           NestJS gateway
  clinical-service/      Clinical domain service
  community-service/     Community domain service
  identity-service/      Identity domain service
  notification-service/  Notifications and realtime side effects

packages/
  types/                 Shared TypeScript types
  ui/                    Shared UI package
  utils/                 Shared utility helpers

pnpm-workspace.yaml
turbo.json
```

## Prerequisites

- Node.js 20+
- pnpm 10+
- Python 3.11+
- Docker, when running local databases or containerized workers
- LiveKit CLI, only when deploying or inspecting the LiveKit voice/video worker

## Local Development

Install JavaScript dependencies:

```bash
pnpm install
```

Run all Turborepo dev targets:

```bash
pnpm run dev
```

Run the patient/client app only:

```bash
pnpm --filter @sinachi/client dev
```

Run targeted backend services:

```bash
pnpm --filter identity-service run dev
pnpm --filter clinical-service run dev
```

Build the monorepo:

```bash
pnpm run build
```

## AI Agent API

The AI agent is a separate FastAPI service in `services/ai-agent`. It provides:

- local/demo auth
- patient context and conversation persistence
- streamed and non-streamed AI chat responses
- LiveKit room token creation
- transcript ingestion from the voice/video worker

Run it locally:

```bash
cd services/ai-agent
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8010
```

Point the client to it:

```env
AI_AGENT_URL=http://localhost:8010/api
NEXT_PUBLIC_AI_AGENT_URL=http://localhost:8010/api
```

Demo login:

```text
email: ashley@sinachi.com
password: demo1234
```

More detail lives in [services/ai-agent/AI_AGENT_INTEGRATION.md](services/ai-agent/AI_AGENT_INTEGRATION.md).

## LiveKit Voice/Video

Voice/video needs two deployed pieces:

1. The FastAPI AI agent API, which can run on Vercel or another API host.
2. A long-running LiveKit worker, which should run on LiveKit Agent Hosting, Render, Railway, Fly.io, a VM, ECS, or similar.

Do not deploy the LiveKit worker as a Vercel serverless function. It must stay connected to LiveKit Cloud so it can accept room dispatches.

Local worker:

```bash
cd services/ai-agent
pip install -e ".[livekit-agent]"
SINACHI_AI_AGENT_BASE=http://127.0.0.1:8010 \
LIVEKIT_WEBHOOK_SECRET=shared-local-secret \
python scripts/sinachi_livekit_agent.py dev
```

Cloud worker secrets should use the deployed API base URL, not localhost:

```env
LIVEKIT_AGENT_NAME=sinachi-medical-agent
LIVEKIT_WEBHOOK_SECRET=same-secret-as-api
SINACHI_AI_AGENT_BASE=https://your-ai-agent-api-domain.com
```

Deploy to LiveKit Agent Hosting from `services/ai-agent`:

```bash
cd services/ai-agent
lk cloud auth
lk agent create --secrets-file=.env.livekit-deploy
```

After the first create, deploy updates with:

```bash
lk agent deploy --secrets-file=.env.livekit-deploy
```

Inspect the worker:

```bash
lk agent status
lk agent logs
```

If the agent joins a room but says nothing, check `lk agent logs`. Common causes are:

- worker crash after joining the room
- incompatible LiveKit SDK options in the deployed worker
- missing LiveKit Inference/STT/TTS access or credits
- `SINACHI_AI_AGENT_BASE` still pointing at `127.0.0.1`
- `LIVEKIT_WEBHOOK_SECRET` mismatch between the worker and FastAPI API

## Deployment

Recommended deployment shape:

| Piece | Suggested host | Notes |
| :--- | :--- | :--- |
| `apps/client` | Vercel | Set `AI_AGENT_URL` and `NEXT_PUBLIC_AI_AGENT_URL` to the deployed AI API `/api` URL. |
| `services/ai-agent` API | Vercel or API host | Set auth, CORS, optional LLM, and LiveKit credentials. |
| LiveKit worker | LiveKit Agent Hosting or persistent worker host | Set `SINACHI_AI_AGENT_BASE` to the deployed AI API base domain, without `/api`. |
| NestJS services | Container or Node service host | Use each service README for local details. |

FastAPI AI agent env:

```env
AI_AGENT_AUTH_SECRET=replace-me
AI_AGENT_CORS_ORIGINS=https://your-client-domain.com
LIVEKIT_URL=wss://your-project.livekit.cloud
LIVEKIT_API_KEY=...
LIVEKIT_API_SECRET=...
LIVEKIT_AGENT_NAME=sinachi-medical-agent
LIVEKIT_WEBHOOK_SECRET=same-secret-as-worker
```

Client env:

```env
AI_AGENT_URL=https://your-ai-agent-api-domain.com/api
NEXT_PUBLIC_AI_AGENT_URL=https://your-ai-agent-api-domain.com/api
```

LiveKit worker env:

```env
LIVEKIT_AGENT_NAME=sinachi-medical-agent
LIVEKIT_WEBHOOK_SECRET=same-secret-as-api
SINACHI_AI_AGENT_BASE=https://your-ai-agent-api-domain.com
```

## Useful Commands

```bash
pnpm run dev
pnpm run build
pnpm run lint
pnpm --filter @sinachi/client test

cd services/ai-agent
uvicorn app.main:app --reload --port 8010
python scripts/sinachi_livekit_agent.py dev
lk agent deploy --secrets-file=.env.livekit-deploy
lk agent logs
```

## Security Notes

- The current AI agent data store is JSON-backed for practice flows.
- Do not commit `.env`, `.env.local`, `.env.livekit-deploy`, API keys, or webhook secrets.
- LiveKit media is handled by LiveKit Cloud; the Sinachi worker receives job dispatches and transcript flow, not a Vercel serverless runtime.
- Replace practice auth and JSON persistence before treating this as a production healthcare system.

## Documentation

- [AI agent integration](services/ai-agent/AI_AGENT_INTEGRATION.md)
- [Client portal architecture](apps/client/PORTAL_ARCHITECTURE.md)
- [Client app README](apps/client/README.md)
- [API gateway README](services/api-gateway/README.md)
- [Identity service README](services/identity-service/README.md)
- [Clinical service README](services/clinical-service/README.md)
- [Community service README](services/community-service/README.md)
- [Notification service README](services/notification-service/README.md)
