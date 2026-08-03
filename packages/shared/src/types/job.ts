import { z } from "zod";

/**
 * Supported languages. Extend this (and the worker's image map)
 * when adding Feature 1 (multi-language engine).
 */
export const SupportedLanguage = z.enum(["python", "javascript"]);
export type SupportedLanguage = z.infer<typeof SupportedLanguage>;

/**
 * Payload the API pushes onto the queue. Validated at the API boundary
 * (before enqueue) and again at the worker boundary (defense in depth —
 * never trust the queue transport implicitly).
 */
export const SubmissionJobSchema = z.object({
  jobId: z.string().uuid(),
  language: SupportedLanguage,
  code: z.string().min(1).max(20_000),
  stdin: z.string().max(5_000).optional(),
  timeoutMs: z.number().int().positive().max(10_000).default(5000),
  submittedAt: z.string().datetime(),
});
export type SubmissionJob = z.infer<typeof SubmissionJobSchema>;

/**
 * Result the worker writes back (and emits over the socket channel
 * scoped to jobId).
 */
export const ExecutionStatus = z.enum([
  "queued",
  "running",
  "completed",
  "failed",
  "timeout",
]);
export type ExecutionStatus = z.infer<typeof ExecutionStatus>;

export const ExecutionResultSchema = z.object({
  jobId: z.string().uuid(),
  status: ExecutionStatus,
  stdout: z.string().optional(),
  stderr: z.string().optional(),
  exitCode: z.number().int().optional(),
  durationMs: z.number().optional(),
  finishedAt: z.string().datetime().optional(),
});
export type ExecutionResult = z.infer<typeof ExecutionResultSchema>;
