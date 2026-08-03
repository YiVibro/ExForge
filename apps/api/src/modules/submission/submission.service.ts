import { v4 as uuidv4 } from "uuid";
import { submissionQueue } from "../../infra/queue";
import type { SubmissionJob } from "@code-exec/shared";

export interface CreateSubmissionInput {
  language: SubmissionJob["language"];
  code: string;
  stdin?: string;
  timeoutMs?: number;
}

export class SubmissionService {
  async create(input: CreateSubmissionInput): Promise<{ jobId: string }> {
    const jobId = uuidv4();

    const job: SubmissionJob = {
      jobId,
      language: input.language,
      code: input.code,
      stdin: input.stdin,
      timeoutMs: input.timeoutMs ?? 5000,
      submittedAt: new Date().toISOString(),
    };

    // Job name = jobId keeps queue inspection (e.g. Bull Board) readable.
    await submissionQueue.add(jobId, job);

    return { jobId };
  }
}
