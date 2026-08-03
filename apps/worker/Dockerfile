# NOTE: this container must be run with the host's Docker socket
# mounted in (-v /var/run/docker.sock:/var/run/docker.sock), since
# the worker spawns sibling containers on the host engine. This is
# why the worker can run on plain EC2 / ECS-on-EC2, but NOT on
# Fargate (no access to a Docker daemon there).

FROM node:20-alpine AS builder
WORKDIR /app

COPY pnpm-workspace.yaml package.json ./
COPY packages/shared/package.json packages/shared/package.json
COPY apps/worker/package.json apps/worker/package.json

RUN corepack enable && pnpm install --frozen-lockfile

COPY packages/shared packages/shared
COPY apps/worker apps/worker
COPY tsconfig.base.json ./

RUN pnpm --filter worker build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

COPY --from=builder /app/apps/worker/dist ./dist
COPY --from=builder /app/apps/worker/package.json ./package.json
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/packages/shared ./packages/shared

CMD ["node", "dist/worker.js"]
