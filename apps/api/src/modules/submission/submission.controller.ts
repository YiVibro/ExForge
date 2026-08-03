import type { Request, Response } from "express";
import { z } from "zod";
import { SupportedLanguage } from "@code-exec/shared";
import { SubmissionService } from "./submission.service";

const CreateSubmissionBody = z.object({
  language: SupportedLanguage,
  code: z.string().min(1).max(20_000),
  stdin: z.string().max(5_000).optional(),
  timeoutMs: z.number().int().positive().max(10_000).optional(),
});

export class SubmissionController {
  constructor(private readonly service: SubmissionService = new SubmissionService()) {}

  create = async (req: Request, res: Response): Promise<void> => {
    const parsed = CreateSubmissionBody.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten().fieldErrors });
      return;
    }

    const { jobId } = await this.service.create(parsed.data);
    res.status(202).json({ jobId });
  };
}
