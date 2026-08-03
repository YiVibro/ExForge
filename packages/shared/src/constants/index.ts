export const QUEUE_NAMES = {
  SUBMISSIONS: "submissions",
} as const;

export const SOCKET_EVENTS = {
  JOB_UPDATE: "job:update", // server -> client, payload: ExecutionResult
  JOB_SUBSCRIBE: "job:subscribe", // client -> server, payload: { jobId }
} as const;

/**
 * Sandbox defaults for container execution (Feature 4: network isolation).
 * Kept centralized so API-side docs/README and worker enforcement
 * can't drift apart.
 */
export const SANDBOX_LIMITS = {
  memory: "128m",
  cpus: "0.5",
  pidsLimit: 64,
  networkMode: "none",
  readOnlyRootfs: true,
  tmpfsSizeMb: 16,
} as const;

export const LANGUAGE_IMAGE_MAP: Record<string, string> = {
  python: "python:3.12-alpine",
  javascript: "node:20-alpine",
};
