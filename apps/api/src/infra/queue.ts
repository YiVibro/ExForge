import { Queue } from "bullmq";
import IORedis from "ioredis";
import { QUEUE_NAMES, type SubmissionJob } from "@code-exec/shared";
import { env } from "../config/env";

export const connection = new IORedis(env.REDIS_URL, {
  maxRetriesPerRequest: null,
});

export const submissionQueue = new Queue<SubmissionJob>(QUEUE_NAMES.SUBMISSIONS, {
  connection,
  defaultJobOptions: {
    attempts: 2,
    backoff: { type: "exponential", delay: 1000 },
    removeOnComplete: { age: 3600 },
    removeOnFail: { age: 86400 },
  },
});
