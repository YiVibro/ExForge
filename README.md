# Distributed Code Execution Engine

## Structure
```
apps/api/       # HTTP + WebSocket server (accepts submissions, reports status)
apps/worker/     # Consumes queue, runs code in sandboxed Docker containers
packages/shared/ # Types, Zod schemas, constants shared by both apps
```

## Prerequisites
- Node.js 20+
- pnpm (`npm i -g pnpm`)
- Docker Desktop / Docker Engine running locally (the worker needs `/var/run/docker.sock`)

## Setup
```bash
pnpm install

cp apps/api/.env.example apps/api/.env
cp apps/worker/.env.example apps/worker/.env

# start redis
docker compose up -d redis

# pull base language images used by the sandbox
docker pull python:3.12-alpine
docker pull node:20-alpine
```

## Run (two terminals)
```bash
pnpm dev:api
pnpm dev:worker
```

## Try it
```bash
curl -X POST http://localhost:4000/api/submissions \
  -H "Content-Type: application/json" \
  -d '{"language":"python","code":"print(1+1)"}'

# -> { "jobId": "..." }

curl http://localhost:4000/api/status/<jobId>
```

## Next features to build (see project notes)
1. Multi-language image caching
2. Multi-worker node cluster + heartbeat/failover
3. Real-time stdout/stderr streaming over Socket.io
4. Network isolation hardening (already scaffolded in `docker.adapter.ts`)
5. Fair-share scheduling across users
