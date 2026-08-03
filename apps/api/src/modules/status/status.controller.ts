import type { Request, Response } from "express";
import { StatusService } from "./status.service";

export class StatusController {
  constructor(private readonly service: StatusService = new StatusService()) {}

  get = async (req: Request, res: Response): Promise<void> => {
    const { jobId } = req.params;
    const result = await this.service.getResult(jobId);

    if (!result) {
      res.status(200).json({ jobId, status: "queued" });
      return;
    }

    res.status(200).json(result);
  };
}
