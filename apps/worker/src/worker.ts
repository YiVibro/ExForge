import { Worker } from "bullmq";
import {
  QUEUE_NAMES,
  SubmissionJobSchema,
  ExecutionResultSchema,
  type SubmissionJob,
} from "@code-exec/shared";
import { env } from "./config/env";
import { connection, saveResult } from "./infra/redis";
import { ExecutionService } from "./modules/execution/execution.service";

const executionService = new ExecutionService();

const worker = new Worker<SubmissionJob>(
  QUEUE_NAMES.SUBMISSIONS,
  async (bullJob) => {
    // Defense in depth: re-validate payload at the worker boundary,
    // don't just trust that only the API ever writes to this queue.
    const job = SubmissionJobSchema.parse(bullJob.data);

    const result = await executionService.execute(job);
    const validated = ExecutionResultSchema.parse(result);

    await saveResult(job.jobId, JSON.stringify(validated));

    // NOTE: real-time delivery (Feature 3) publishes `validated` to a
    // Redis pub/sub channel here, which the API subscribes to and
    // forwards over Socket.io — keeps the worker decoupled from
    // knowing about WebSocket connections directly.

    return validated;
  },
  {
    connection,
    concurrency: env.WORKER_CONCURRENCY,
  }
);

worker.on("completed", (job) => {
  // eslint-disable-next-line no-console
  console.log(`Job ${job.id} completed`);
});

worker.on("failed", (job, err) => {
  // eslint-disable-next-line no-console
  console.error(`Job ${job?.id} failed:`, err.message);
});

// eslint-disable-next-line no-console
console.log(`Worker started, concurrency=${env.WORKER_CONCURRENCY}`);
