import IORedis from "ioredis";
import { env } from "../config/env";

export const connection = new IORedis(env.REDIS_URL, {
  maxRetriesPerRequest: null,
});

const resultKey = (jobId: string) => `result:${jobId}`;

export async function saveResult(jobId: string, resultJson: string): Promise<void> {
  // 1 hour TTL — results are meant to be picked up promptly by the
  // client (via socket) or polling; not a long-term store.
  await connection.set(resultKey(jobId), resultJson, "EX", 3600);
}
