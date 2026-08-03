import type { SubmissionJob, ExecutionResult } from "@code-exec/shared";
import { runInSandbox } from "./docker.adapter";

export class ExecutionService {
  async execute(job: SubmissionJob): Promise<ExecutionResult> {
    const startedAt = Date.now();

    try {
      const { stdout, stderr, exitCode, timedOut } = await runInSandbox(
        job.language,
        job.code,
        job.stdin,
        job.timeoutMs
      );

      return {
        jobId: job.jobId,
        status: timedOut ? "timeout" : exitCode === 0 ? "completed" : "failed",
        stdout,
        stderr,
        exitCode,
        durationMs: Date.now() - startedAt,
        finishedAt: new Date().toISOString(),
      };
    } catch (err) {
      return {
        jobId: job.jobId,
        status: "failed",
        stderr: err instanceof Error ? err.message : "Unknown execution error",
        durationMs: Date.now() - startedAt,
        finishedAt: new Date().toISOString(),
      };
    }
  }
}
