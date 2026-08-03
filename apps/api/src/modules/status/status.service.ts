import { connection } from "../../infra/queue";
import { ExecutionResultSchema, type ExecutionResult } from "@code-exec/shared";

const resultKey = (jobId: string) => `result:${jobId}`;

export class StatusService {
  async getResult(jobId: string): Promise<ExecutionResult | null> {
    const raw = await connection.get(resultKey(jobId));
    if (!raw) return null;

    const parsed = ExecutionResultSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  }
}
